from flask import Blueprint, request, jsonify, current_app
from . import db
from .models import User, Product, Transaction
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
    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'User already exists'}), 409
    password_hash = hash_password(password)
    user = User(email=email, password_hash=password_hash, role=role)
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
