from app import create_app
from extensions import db
from models import User, Post, Comment, Like
from werkzeug.security import generate_password_hash
import random
from datetime import datetime, timedelta

def seed_data():
    app = create_app()
    with app.app_context():
        # Clear existing data
        db.drop_all()
        db.create_all()

        print("Database tables created.")

        # Create Admins
        admin_user = User(
            full_name='CivicConnect Admin',
            username='admin_department',
            email='admin@civicconnect.com',
            password_hash=generate_password_hash('password123'),
            is_admin=True
        )

        # Create Users
        users = []
        for i in range(1, 6):
            user = User(
                full_name=f'User FullName {i}',
                username=f'user{i}',
                email=f'user{i}@example.com',
                password_hash=generate_password_hash('password123'),
                is_admin=False
            )
            users.append(user)

        db.session.add(admin_user)
        db.session.add_all(users)
        db.session.commit()
        print("Users created.")

        # Departments and Locations
        departments = ['Water', 'Roads', 'Electricity', 'Sanitation', 'Public Parks']
        locations = ['Downtown', 'Westside', 'North Hills', 'Eastside', 'South Park']
        statuses = ['Pending', 'In Progress', 'Resolved']
        # Instead of real image URLs, use dummy image generator URLs or local paths.
        # Since local uploads are expected, you can use picsum photos as placeholders for testing if your app supports external URLs in media_url, or we can use generic placeholders.
        placeholders = [
            'https://picsum.photos/seed/1/600/400',
            'https://picsum.photos/seed/2/600/400',
            'https://picsum.photos/seed/3/600/400',
            'https://picsum.photos/seed/4/600/400',
            'https://picsum.photos/seed/5/600/400'
        ]

        # Create Posts
        posts = []
        for i in range(10):
            user = random.choice(users)
            post = Post(
                user_id=user.id,
                media_url=random.choice(placeholders),
                caption=f"This is a civic issue report #{i+1}. Please look into this immediately.",
                department=random.choice(departments),
                location=random.choice(locations),
                status=random.choice(statuses),
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 5))
            )
            posts.append(post)

        db.session.add_all(posts)
        db.session.commit()
        print("Posts created.")

        # Add some comments and likes
        for post in posts:
            # Likes
            num_likes = random.randint(0, 5)
            likers = random.sample(users, num_likes)
            for liker in likers:
                like = Like(user_id=liker.id, post_id=post.id)
                db.session.add(like)
            
            # Comments
            num_comments = random.randint(1, 3)
            for _ in range(num_comments):
                commenter = random.choice(users)
                comment = Comment(
                    user_id=commenter.id,
                    post_id=post.id,
                    text=f"This is a comment on issue from {commenter.username}"
                )
                db.session.add(comment)

        db.session.commit()
        print("Comments and Likes added.")
        print("Seed complete! You can now login with 'user1' (password 'password123') or 'admin_department' (password 'password123').")

if __name__ == '__main__':
    seed_data()
