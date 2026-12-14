from flask import Blueprint, request, jsonify, current_app
from . import db
from .models import User, Product, Transaction, ContactMessage, UserFeedback
from .utils import hash_password, verify_password, generate_jwt, decode_jwt
from datetime import datetime

api_bp = Blueprint('api', __name__)

# ---------- Authentication ----------
@api_bp.route('/auth/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'visitor')
    full_name = data.get('full_name')
    gender = data.get('gender')
    dob = data.get('dob')

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'User already exists'}), 409

    password_hash = hash_password(password)
    user = User(
        email=email,
        password_hash=password_hash,
        role=role,
        full_name=full_name,
        gender=gender,
        dob=dob
    )
    db.session.add(user)
    db.session.commit()
    token = generate_jwt(user.id, user.role)
    return jsonify({'message': 'User created', 'token': token}), 201

@api_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400
    user = User.query.filter_by(email=email).first()
    if not user or not verify_password(password, user.password_hash):
        return jsonify({'error': 'Invalid credentials'}), 401
    token = generate_jwt(user.id, user.role)
    return jsonify({'message': 'Login successful', 'token': token}), 200

@api_bp.route('/auth/profile', methods=['GET', 'PUT'])
def profile():
    auth = request.headers.get('Authorization')
    if not auth or not auth.startswith('Bearer '):
        return jsonify({'error': 'Missing token'}), 401
    payload = decode_jwt(auth.split(' ')[1])
    if not payload:
        return jsonify({'error': 'Invalid or expired token'}), 401

    user_id = payload.get('sub')
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    if request.method == 'GET':
        return jsonify({
            'id': user.id,
            'email': user.email,
            'role': user.role,
            'full_name': user.full_name,
            'gender': user.gender,
            'dob': user.dob,
            'created_at': user.created_at.isoformat() if user.created_at else None
        }), 200

    elif request.method == 'PUT':
        data = request.get_json()
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'gender' in data:
            user.gender = data['gender']
        if 'dob' in data:
            user.dob = data['dob']
        if 'email' in data:
            email = data['email']
            if email != user.email:
                if User.query.filter_by(email=email).first():
                    return jsonify({'error': 'Email already in use'}), 409
                user.email = email

        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'user': {
                'id': user.id,
                'email': user.email,
                'role': user.role,
                'full_name': user.full_name,
                'gender': user.gender,
                'dob': user.dob
            }
        }), 200

# ---------- Product CRUD ----------
@api_bp.route('/products', methods=['GET'])
def list_products():
    category = request.args.get('category')
    query = Product.query
    if category:
        query = query.filter_by(category=category)
    products = query.all()
    result = [{
        'id': p.id,
        'name': p.name,
        'description': p.description,
        'category': p.category,
        'website_url': p.website_url,
        'image_url': p.image_url,
        'price': p.price,
        'click_count': p.click_count
    } for p in products]
    return jsonify(result), 200

@api_bp.route('/products', methods=['POST'])
def create_product():
    # Admin only – simple role check via JWT
    auth = request.headers.get('Authorization')
    if not auth or not auth.startswith('Bearer '):
        return jsonify({'error': 'Missing token'}), 401
    payload = decode_jwt(auth.split(' ')[1])
    if not payload or payload.get('role') != 'admin':
        return jsonify({'error': 'Admin privileges required'}), 403
    data = request.get_json()
    product = Product(
        name=data['name'],
        description=data.get('description'),
        category=data['category'],
        website_url=data['website_url'],
        image_url=data.get('image_url'),
        price=data.get('price')
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({'message': 'Product created', 'id': product.id}), 201

@api_bp.route('/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    auth = request.headers.get('Authorization')
    if not auth or not auth.startswith('Bearer '):
        return jsonify({'error': 'Missing token'}), 401
    payload = decode_jwt(auth.split(' ')[1])
    if not payload or payload.get('role') != 'admin':
        return jsonify({'error': 'Admin privileges required'}), 403
    product = Product.query.get_or_404(product_id)
    data = request.get_json()
    for field in ['name', 'description', 'category', 'website_url', 'image_url', 'price']:
        if field in data:
            setattr(product, field, data[field])
    db.session.commit()
    return jsonify({'message': 'Product updated'}), 200

@api_bp.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    auth = request.headers.get('Authorization')
    if not auth or not auth.startswith('Bearer '):
        return jsonify({'error': 'Missing token'}), 401
    payload = decode_jwt(auth.split(' ')[1])
    if not payload or payload.get('role') != 'admin':
        return jsonify({'error': 'Admin privileges required'}), 403
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({'message': 'Product deleted'}), 200

# ---------- Click Tracking ----------
@api_bp.route('/products/<int:product_id>/click', methods=['POST'])
def record_click(product_id):
    product = Product.query.get_or_404(product_id)
    product.click_count = Product.click_count + 1 if product.click_count else 1
    db.session.commit()
    return jsonify({'message': 'Click recorded', 'click_count': product.click_count}), 200

# ---------- Transaction (placeholder) ----------
@api_bp.route('/transactions', methods=['POST'])
def create_transaction():
    # This endpoint would be called by the payment service after a successful payment.
    data = request.get_json()
    required = ['user_id', 'product_id', 'amount', 'payment_status', 'payment_gateway']
    if not all(k in data for k in required):
        return jsonify({'error': 'Missing fields'}), 400
    txn = Transaction(
        user_id=data['user_id'],
        product_id=data['product_id'],
        amount=data['amount'],
        payment_status=data['payment_status'],
        payment_gateway=data['payment_gateway']
    )
    db.session.add(txn)
    db.session.commit()
    return jsonify({'message': 'Transaction recorded', 'id': txn.id}), 201

# ---------- Contact Us ----------
@api_bp.route('/contact', methods=['POST'])
def submit_contact():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')
    subject = data.get('subject')
    message = data.get('message')

    if not name or not email or not message:
        return jsonify({'error': 'Name, email, and message are required fields.'}), 400

    contact_msg = ContactMessage(
        name=name,
        email=email,
        subject=subject,
        message=message
    )
    db.session.add(contact_msg)
    db.session.commit()
    return jsonify({'message': 'Message sent successfully!'}), 201

# ---------- Feedback ----------
@api_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    data = request.get_json() or {}
    rating = data.get('rating')
    feedback_text = data.get('feedback')
    name = data.get('name')

    if not rating or not feedback_text:
        return jsonify({'error': 'Rating and feedback text are required.'}), 400

    try:
        rating = int(rating)
        if not (1 <= rating <= 5):
            raise ValueError
    except ValueError:
        return jsonify({'error': 'Rating must be an integer between 1 and 5.'}), 400

    # Optional: Associate with logged in user
    user_id = None
    auth = request.headers.get('Authorization')
    if auth and auth.startswith('Bearer '):
        token = auth.split(' ')[1]
        payload = decode_jwt(token)
        if payload:
            user_id = payload.get('sub')
            # If name is not provided, fetch user's full name
            if not name:
                user = User.query.get(user_id)
                if user and user.full_name:
                    name = user.full_name

    feedback = UserFeedback(
        user_id=user_id,
        name=name or 'Anonymous',
        rating=rating,
        feedback=feedback_text
    )
    db.session.add(feedback)
    db.session.commit()
    return jsonify({'message': 'Feedback submitted successfully!'}), 201

@api_bp.route('/feedback', methods=['GET'])
def list_feedback():
    # Return last 6 feedbacks with rating, comment, user details
    feedbacks = UserFeedback.query.order_by(UserFeedback.created_at.desc()).limit(6).all()
    result = [{
        'id': f.id,
        'name': f.name or 'Anonymous',
        'rating': f.rating,
        'feedback': f.feedback,
        'created_at': f.created_at.isoformat() if f.created_at else None
    } for f in feedbacks]
    return jsonify(result), 200

