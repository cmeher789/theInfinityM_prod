import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from dotenv import load_dotenv
import pymysql
pymysql.install_as_MySQLdb()
# Load environment variables from .env if present
load_dotenv()

# Initialize extensions (they will be attached to app later)
db = SQLAlchemy()
migrate = Migrate()

def create_app():
    app = Flask(__name__)

    # Basic configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    secret_key = os.getenv('SECRET_KEY')
    if not secret_key:
        raise RuntimeError('SECRET_KEY must be set in the environment')
    app.config['SECRET_KEY'] = secret_key

    # Initialise extensions
    db.init_app(app)
    migrate.init_app(app, db)
    # Import models so that Flask-Migrate can detect tables
    from . import models
    
    # Automatically create tables on startup
    with app.app_context():
        db.create_all()

    CORS(app, resources={r"/api/*": {"origins": "*"}})  # Adjust origins in production

    # Register blueprints (routes)
    from .routes import api_bp
    app.register_blueprint(api_bp, url_prefix='/api')

    from .exam_routes import exam_bp
    app.register_blueprint(exam_bp, url_prefix='/api/exam')

    # Simple health check
    @app.route('/')
    def health():
        return {"status": "ok"}
    # CLI command to seed dummy data
    @app.cli.command('seed')
    def seed():
        """Create dummy data for testing."""
        from .models import User, Product
        from .utils import hash_password
        # Admin user
        if not User.query.filter_by(email='admin@example.com').first():
            admin = User(email='admin@example.com',
                         password_hash=hash_password('admin123'),
                         role='admin')
            db.session.add(admin)
        # Sample products
        sample_products = [
            {
                'name': 'Sample SaaS',
                'description': 'A sample SaaS product',
                'category': 'SaaS',
                'website_url': 'https://example.com/saas',
                'image_url': '',
                'price': None
            },
            {
                'name': 'Health Tracker',
                'description': 'Health app demo',
                'category': 'Healthcare',
                'website_url': 'https://example.com/health',
                'image_url': '',
                'price': None
            },
            {
                'name': 'Fun Game',
                'description': 'Entertainment game',
                'category': 'Entertainment',
                'website_url': 'https://example.com/game',
                'image_url': '',
                'price': None
            }
        ]
        for prod_data in sample_products:
            if not Product.query.filter_by(name=prod_data['name']).first():
                prod = Product(**prod_data)
                db.session.add(prod)
        db.session.commit()
        print('Dummy data seeded.')
    return app
