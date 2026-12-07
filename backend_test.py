import os
import requests
import sys
import json
from datetime import datetime

class MMASAPITester:
    def __init__(self, base_url=os.environ.get("MMAS_API_BASE_URL", "http://localhost:8001")):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.admin_token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.admin_token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                try:
                    error_detail = response.json()
                    details += f", Response: {error_detail}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"status": "success"}
            return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_health_check(self):
        """Test API health check"""
        print("\n🔍 Testing API Health Check...")
        result = self.run_test("API Health Check", "GET", "", 200)
        return result is not None

    def test_admin_login(self):
        """Test admin login"""
        print("\n🔍 Testing Admin Authentication...")
        
        # Test admin login
        login_data = {
            "email": os.environ["ADMIN_EMAIL"],
            "password": os.environ["ADMIN_PASSWORD"]
        }
        
        result = self.run_test("Admin Login", "POST", "admin/login", 200, login_data)
        
        if result and 'access_token' in result:
            self.admin_token = result['access_token']
            print(f"   Admin token obtained: {self.admin_token[:20]}...")
            
            # Test token verification
            verify_result = self.run_test("Admin Token Verification", "GET", "admin/verify", 200)
            return verify_result is not None
        
        return False

    def test_products_api(self):
        """Test products CRUD operations"""
        print("\n🔍 Testing Products API...")
        
        # Get all products
        products = self.run_test("Get All Products", "GET", "products", 200)
        if not products:
            return False
        
        print(f"   Found {len(products)} products")
        
        # Test category filtering
        if products:
            categories = list(set(p.get('category', '') for p in products))
            if categories:
                category = categories[0]
                filtered = self.run_test(f"Filter Products by Category ({category})", "GET", f"products?category={category}", 200)
                if filtered:
                    print(f"   Category filter returned {len(filtered)} products")
        
        # Test individual product retrieval
        if products:
            product_id = products[0]['product_id']
            product = self.run_test("Get Single Product", "GET", f"products/{product_id}", 200)
            if product:
                print(f"   Retrieved product: {product['name']}")
        
        # Test creating a new product (admin required)
        if self.admin_token:
            test_product = {
                "name": "Test Security Lock",
                "description": "A test product for API testing",
                "price": 5000.0,
                "sku": f"TEST-{datetime.now().strftime('%Y%m%d%H%M%S')}",
                "category": "Smart Locks",
                "stock": 10,
                "low_stock_threshold": 5,
                "warranty": "1 year",
                "images": [{"url": "https://via.placeholder.com/400x400", "alt": "Test product"}],
                "specifications": {"Material": "Steel", "Color": "Black"}
            }
            
            created_product = self.run_test("Create Product", "POST", "products", 200, test_product)
            
            if created_product:
                product_id = created_product['product_id']
                print(f"   Created product ID: {product_id}")
                
                # Test updating the product
                update_data = {
                    "stock": 15,
                    "price": 5500.0
                }
                
                updated = self.run_test("Update Product", "PUT", f"products/{product_id}", 200, update_data)
                
                if updated:
                    print(f"   Updated product stock to {updated['stock']}")
                
                # Test deleting the product
                self.run_test("Delete Product", "DELETE", f"products/{product_id}", 200)
        
        return True

    def test_orders_api(self):
        """Test orders functionality"""
        print("\n🔍 Testing Orders API...")
        
        # First, get products to create an order
        products = self.run_test("Get Products for Order", "GET", "products", 200)
        if not products:
            print("   No products available for order testing")
            return False
        
        # Create a test order
        test_order = {
            "customer_info": {
                "full_name": "John Doe",
                "email": "john@test.com",
                "phone": "+254700000000",
                "address": "123 Test Street",
                "city": "Nairobi"
            },
            "items": [
                {
                    "product_id": products[0]['product_id'],
                    "product_name": products[0]['name'],
                    "quantity": 1,
                    "price": products[0]['price']
                }
            ],
            "total": products[0]['price'],
            "payment_method": "paybill"
        }
        
        created_order = self.run_test("Create Order", "POST", "orders", 200, test_order)
        
        if created_order:
            order_id = created_order['order_id']
            print(f"   Created order ID: {order_id}")
            
            # Test order tracking
            tracked_order = self.run_test("Track Order", "GET", f"orders/track/{order_id}", 200)
            
            if tracked_order:
                print(f"   Tracked order status: {tracked_order['status']}")
            
            # Test admin order management
            if self.admin_token:
                # Get all orders (admin)
                all_orders = self.run_test("Get All Orders (Admin)", "GET", "orders", 200)
                
                if all_orders:
                    print(f"   Admin can see {len(all_orders)} orders")
                
                # Update order status
                status_update = {
                    "status": "Paid",
                    "payment_proof": "TEST123456"
                }
                
                self.run_test("Update Order Status", "PUT", f"orders/{order_id}/status", 200, status_update)
        
        return True

    def test_admin_dashboard(self):
        """Test admin dashboard functionality"""
        print("\n🔍 Testing Admin Dashboard...")
        
        if not self.admin_token:
            print("   No admin token available")
            return False
        
        # Test dashboard stats
        stats = self.run_test("Get Dashboard Stats", "GET", "admin/dashboard", 200)
        
        if stats:
            print(f"   Dashboard stats: {stats['total_products']} products, {stats['total_orders']} orders")
            print(f"   Revenue: KES {stats['total_revenue']:,.2f}")
        
        # Test sales reports
        for period in ['daily', 'weekly', 'monthly']:
            report = self.run_test(f"Sales Report ({period})", "GET", f"admin/reports/sales?period={period}", 200)
            if report:
                print(f"   {period.capitalize()} report: {report['total_orders']} orders, KES {report['total_sales']:,.2f}")
        
        return True

    def test_categories_api(self):
        """Test categories API"""
        print("\n🔍 Testing Categories API...")
        
        categories = self.run_test("Get Categories", "GET", "categories", 200)
        
        if categories:
            print(f"   Found {len(categories)} categories")
        
        return categories is not None

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting MMAS International API Tests")
        print("=" * 50)
        
        # Test sequence
        tests = [
            self.test_health_check,
            self.test_admin_login,
            self.test_products_api,
            self.test_categories_api,
            self.test_orders_api,
            self.test_admin_dashboard
        ]
        
        for test in tests:
            try:
                test()
            except Exception as e:
                print(f"❌ Test failed with exception: {str(e)}")
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = MMASAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())