from flask import Blueprint, render_template, redirect, url_for, flash, request
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import login_user, logout_user, login_required, current_user
from models import User
from extensions import db

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        user_identifier = request.form.get('user_identifier')  # mobile, username, or email
        password = request.form.get('password')
        
        user = User.query.filter((User.username == user_identifier) | (User.email == user_identifier) | (User.phone_number == user_identifier)).first()
        if user and check_password_hash(user.password_hash, password):
            login_user(user)
            if user.is_admin:
                return redirect(url_for('admin.dashboard'))
            return redirect(url_for('main.feed'))
        else:
            flash('Please check your login details and try again.')
            return redirect(url_for('auth.login'))
            
    return render_template('login.html')

@auth_bp.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        email_or_phone = request.form.get('email_or_phone')
        full_name = request.form.get('full_name')
        username = request.form.get('username')
        password = request.form.get('password')
        
        is_email = '@' in email_or_phone if email_or_phone else False
        email = email_or_phone if is_email else None
        phone = email_or_phone if not is_email else None
        
        # Check if user already exists
        user_by_username = User.query.filter_by(username=username).first()
        if user_by_username:
            flash('Username already exists')
            return redirect(url_for('auth.signup'))
            
        if email:
            user_by_email = User.query.filter_by(email=email).first()
            if user_by_email:
                flash('Email address already exists')
                return redirect(url_for('auth.signup'))
        if phone:
            user_by_phone = User.query.filter_by(phone_number=phone).first()
            if user_by_phone:
                flash('Phone number already exists')
                return redirect(url_for('auth.signup'))
            
        new_user = User(
            full_name=full_name,
            username=username, 
            email=email,
            phone_number=phone,
            password_hash=generate_password_hash(password, method='scrypt')
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return redirect(url_for('auth.login'))
        
    return render_template('signup.html')

@auth_bp.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('main.feed'))
