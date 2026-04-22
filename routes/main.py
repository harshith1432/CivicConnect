from flask import Blueprint, render_template, request, redirect, url_for, flash, current_app, jsonify
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename
from models import Post, Comment, Like, User, Story
from extensions import db
import os
from datetime import datetime, timedelta

main_bp = Blueprint('main', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov', 'webm'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def is_video(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in {'mp4', 'mov', 'webm'}

# ── Home / Feed ──────────────────────────────────────────────────────
@main_bp.route('/')
def feed():
    posts = Post.query.order_by(Post.created_at.desc()).all()
    # Fetch users with active stories
    now = datetime.utcnow()
    story_users = User.query.join(Story).filter(Story.expires_at > now).distinct().all()
    return render_template('feed.html', posts=posts, story_users=story_users, Like=Like, Comment=Comment)

# ── Reels ────────────────────────────────────────────────────────────
@main_bp.route('/reels')
def reels():
    posts = Post.query.filter(
        db.or_(
            Post.media_url.like('%.mp4'),
            Post.media_url.like('%.mov'),
            Post.media_url.like('%.webm')
        )
    ).order_by(Post.created_at.desc()).all()
    return render_template('reels.html', posts=posts, Like=Like)

# ── Create Post ──────────────────────────────────────────────────────
@main_bp.route('/post/create', methods=['GET', 'POST'])
@login_required
def create_post():
    departments = ['Water', 'Roads', 'Electricity', 'Sanitation', 'Public Parks']
    if request.method == 'POST':
        file = request.files.get('media')
        caption = request.form.get('caption', '')
        department = request.form.get('department')
        location = request.form.get('location')
        status = request.form.get('status', 'Pending')

        if not file or file.filename == '':
            flash('Please select a media file.')
            return redirect(request.url)

        if not allowed_file(file.filename):
            flash('File type not supported. Use jpg, png, gif, mp4, mov, or webm.')
            return redirect(request.url)

        if not department or not location:
            flash('Department and location are required.')
            return redirect(request.url)

        filename = secure_filename(file.filename)
        # Make filename unique
        import time
        name, ext = os.path.splitext(filename)
        filename = f"{name}_{int(time.time())}{ext}"
        file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)

        media_url = url_for('static', filename='uploads/' + filename)

        new_post = Post(
            user_id=current_user.id,
            media_url=media_url,
            caption=caption,
            department=department,
            location=location,
            status=status
        )
        db.session.add(new_post)
        db.session.commit()
        flash('Your report has been posted!', 'success')
        return redirect(url_for('main.feed'))

    return render_template('create_post.html', departments=departments)

# ── Like Post ────────────────────────────────────────────────────────
@main_bp.route('/post/<int:post_id>/like', methods=['POST'])
@login_required
def like_post(post_id):
    like = Like.query.filter_by(user_id=current_user.id, post_id=post_id).first()
    if like:
        db.session.delete(like)
        status = 'unliked'
    else:
        new_like = Like(user_id=current_user.id, post_id=post_id)
        db.session.add(new_like)
        status = 'liked'
    db.session.commit()
    
    post = Post.query.get_or_404(post_id)
    return jsonify({
        'status': status,
        'like_count': post.likes.count()
    })

# ── Comment ──────────────────────────────────────────────────────────
@main_bp.route('/post/<int:post_id>/comment', methods=['POST'])
@login_required
def comment_post(post_id):
    if request.is_json:
        data = request.get_json()
        text = data.get('text', '').strip()
    else:
        text = request.form.get('text', '').strip()

    if not text:
        return jsonify({'error': 'Comment text required'}), 400
        
    new_comment = Comment(user_id=current_user.id, post_id=post_id, text=text)
    db.session.add(new_comment)
    db.session.commit()
    
    return jsonify({
        'status': 'success',
        'comment': {
            'username': current_user.username,
            'text': text,
            'created_at': new_comment.created_at.strftime('%b %d, %Y')
        }
    })

# ── Delete Post ──────────────────────────────────────────────────────
@main_bp.route('/post/<int:post_id>/delete')
@login_required
def delete_post(post_id):
    post = Post.query.get_or_404(post_id)
    if post.user_id != current_user.id and not current_user.is_admin:
        flash('Unauthorized.')
        return redirect(url_for('main.feed'))
    db.session.delete(post)
    db.session.commit()
    flash('Post deleted.', 'success')
    return redirect(url_for('main.feed'))

# ── Search ───────────────────────────────────────────────────────────
@main_bp.route('/search')
@login_required
def search():
    query = request.args.get('q', '').strip()
    users = []
    posts = []
    if query:
        users = User.query.filter(
            db.or_(
                User.username.ilike(f'%{query}%'),
                User.full_name.ilike(f'%{query}%')
            )
        ).filter(User.id != current_user.id).limit(15).all()
        posts = Post.query.filter(
            db.or_(
                Post.caption.ilike(f'%{query}%'),
                Post.department.ilike(f'%{query}%'),
                Post.location.ilike(f'%{query}%'),
                Post.status.ilike(f'%{query}%')
            )
        ).order_by(Post.created_at.desc()).limit(30).all()
    return render_template('search.html', users=users, posts=posts, query=query)

@main_bp.route('/post/<int:post_id>/json')
@login_required
def post_json(post_id):
    post = Post.query.get_or_404(post_id)
    likes_count = post.likes.count()
    is_liked = post.likes.filter_by(user_id=current_user.id).first() is not None
    
    comments = []
    for comment in post.comments.order_by(Comment.created_at.desc()).all():
        comments.append({
            'username': comment.author.username,
            'text': comment.text,
            'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S')
        })
        
    return jsonify({
        'id': post.id,
        'username': post.author.username,
        'avatar': f"https://ui-avatars.com/api/?name={post.author.username}&background=random",
        'media_url': post.media_url,
        'caption': post.caption,
        'department': post.department,
        'location': post.location,
        'likes_count': likes_count,
        'is_liked': is_liked,
        'comments': comments,
        'created_at': post.created_at.strftime('%B %d, %Y'),
        'status': post.status,
        'user_id': post.author.id,
        'is_following': current_user.is_following(post.author)
    })

# ── Explore ──────────────────────────────────────────────────────────
@main_bp.route('/explore')
@login_required
def explore():
    from sqlalchemy.sql.expression import func
    dept = request.args.get('dept')
    if dept:
        posts = Post.query.filter_by(department=dept).order_by(func.random()).limit(24).all()
    else:
        posts = Post.query.order_by(func.random()).limit(24).all()
    return render_template('explore.html', posts=posts)

# ── Messages ─────────────────────────────────────────────────────────
@main_bp.route('/messages')
@login_required
def messages():
    users = User.query.filter(User.id != current_user.id).order_by(User.id.desc()).limit(20).all()
    return render_template('messages.html', users=users)

# ── Notifications ────────────────────────────────────────────────────
@main_bp.route('/notifications')
@login_required
def notifications():
    # Show recent posts by others for simulated notifications
    posts = Post.query.filter(Post.user_id != current_user.id).order_by(Post.created_at.desc()).limit(10).all()
    return render_template('notifications.html', posts=posts)

# ── Follow / Unfollow ──────────────────────────────────────────────
@main_bp.route('/follow/<username>', methods=['POST'])
@login_required
def follow(username):
    user = User.query.filter_by(username=username).first()
    if user is None:
        return jsonify({'error': 'User not found'}), 404
    if user == current_user:
        return jsonify({'error': 'You cannot follow yourself'}), 400
    current_user.follow(user)
    db.session.commit()
    return jsonify({
        'status': 'followed', 
        'follower_count': user.followers.count(),
        'is_following': True
    })

@main_bp.route('/unfollow/<username>', methods=['POST'])
@login_required
def unfollow(username):
    user = User.query.filter_by(username=username).first()
    if user is None:
        return jsonify({'error': 'User not found'}), 404
    current_user.unfollow(user)
    db.session.commit()
    return jsonify({
        'status': 'unfollowed', 
        'follower_count': user.followers.count(),
        'is_following': False
    })

# ── Stories ──────────────────────────────────────────────────────────
@main_bp.route('/story/create', methods=['POST'])
@login_required
def create_story():
    file = request.files.get('media')
    if not file or file.filename == '':
        return jsonify({'error': 'No file uploaded'}), 400
    
    if not allowed_file(file.filename):
         return jsonify({'error': 'Invalid file type'}), 400
    
    filename = secure_filename(file.filename)
    import time
    name, ext = os.path.splitext(filename)
    filename = f"story_{name}_{int(time.time())}{ext}"
    file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)
    
    media_url = url_for('static', filename='uploads/' + filename)
    
    new_story = Story(
        user_id=current_user.id,
        media_url=media_url,
        expires_at=datetime.utcnow() + timedelta(hours=24)
    )
    db.session.add(new_story)
    db.session.commit()
    
    return jsonify({'status': 'success', 'media_url': media_url})

@main_bp.route('/stories')
@login_required
def get_stories():
    now = datetime.utcnow()
    # Fetch stories from followed users and self
    followed_ids = [u.id for u in current_user.followed.all()]
    followed_ids.append(current_user.id)
    
    active_stories = Story.query.filter(
        Story.user_id.in_(followed_ids),
        Story.expires_at > now
    ).order_by(Story.created_at.desc()).all()
    
    stories_by_user = {}
    for story in active_stories:
        if story.user_id not in stories_by_user:
            stories_by_user[story.user_id] = {
                'username': story.user.username,
                'user_id': story.user_id,
                'avatar': url_for('static', filename='img/default-avatar.png'), # Fallback
                'stories': []
            }
        stories_by_user[story.user_id]['stories'].append({
            'id': story.id,
            'media_url': story.media_url,
            'created_at': story.created_at.isoformat(),
            'is_video': is_video(story.media_url)
        })
    
    return jsonify(list(stories_by_user.values()))

@main_bp.route('/stories/<int:user_id>')
@login_required
def get_user_stories(user_id):
    now = datetime.utcnow()
    stories = Story.query.filter(
        Story.user_id == user_id,
        Story.expires_at > now
    ).order_by(Story.created_at.asc()).all()
    
    if not stories:
        return jsonify({'status': 'error', 'message': 'No stories found'}), 404
        
    return jsonify({
        'status': 'success',
        'stories': [{
            'id': s.id,
            'media_url': s.media_url,
            'username': s.user.username,
            'user_avatar': f"https://ui-avatars.com/api/?name={s.user.username}&background=random",
            'created_at': s.created_at.strftime('%H:%M'),
            'is_video': is_video(s.media_url)
        } for s in stories]
    })

# ── Profile ──────────────────────────────────────────────────────────
@main_bp.route('/profile')
@login_required
def profile():
    posts = Post.query.filter_by(user_id=current_user.id).order_by(Post.created_at.desc()).all()
    return render_template('profile.html', user=current_user, posts=posts)

# ── Edit Profile ─────────────────────────────────────────────────────
@main_bp.route('/profile/edit', methods=['GET', 'POST'])
@login_required
def edit_profile():
    if request.method == 'POST':
        current_user.full_name = request.form.get('full_name', current_user.full_name)
        current_user.username = request.form.get('username', current_user.username)
        db.session.commit()
        flash('Profile updated!', 'success')
        return redirect(url_for('main.profile'))
    return render_template('edit_profile.html', user=current_user)
