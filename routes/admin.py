from flask import Blueprint, render_template, request, redirect, url_for, flash, current_app
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename
from models import Post, Resolution
from extensions import db
import os
from functools import wraps

admin_bp = Blueprint('admin', __name__)

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin:
            flash('You do not have permission to access that page.')
            return redirect(url_for('main.feed'))
        return f(*args, **kwargs)
    return decorated_function

@admin_bp.route('/dashboard')
@login_required
@admin_required
def dashboard():
    status_filter = request.args.get('status')
    if status_filter:
        posts = Post.query.filter_by(status=status_filter).order_by(Post.created_at.desc()).all()
    else:
        posts = Post.query.order_by(Post.created_at.desc()).all()
    return render_template('dashboard.html', posts=posts)

@admin_bp.route('/post/<int:post_id>/resolve', methods=['POST'])
@login_required
@admin_required
def resolve_post(post_id):
    post = Post.query.get_or_404(post_id)
    description = request.form.get('description')
    
    media_url = None
    if 'media' in request.files:
        file = request.files['media']
        if file.filename != '':
            filename = secure_filename(file.filename)
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            media_url = url_for('static', filename='uploads/' + filename)
    
    resolution = Resolution(
        post_id=post.id,
        media_url=media_url,
        description=description
    )
    db.session.add(resolution)
    
    post.status = 'Resolved'
    db.session.commit()
    
    flash('Post marked as resolved.')
    return redirect(url_for('admin.dashboard'))

@admin_bp.route('/post/<int:post_id>/status', methods=['POST'])
@login_required
@admin_required
def update_status(post_id):
    post = Post.query.get_or_404(post_id)
    new_status = request.form.get('status')
    if new_status in ['Pending', 'In Progress', 'Resolved']:
        post.status = new_status
        db.session.commit()
    return redirect(url_for('admin.dashboard'))
