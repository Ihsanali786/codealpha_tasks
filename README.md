Project Testing Instructions
1. ConnectSphere
Run the frontend and backend servers.
Create an account or log in to explore the social media platform features such as posts, likes, comments, follows, and notifications.
2. MERN E-Commerce

Customer Access:

Register a new account or log in as a customer.
Browse products, add items to cart, and place orders.

Admin Access:

Open MongoDB Compass.
Go to the users collection.
Change the user's role field from:
"role": "customer"

to:

"role": "admin"
Log in again to access the admin dashboard and product/order management features.

Note: The project uses role-based authentication, and admin privileges are controlled through the user's role in the database.

 A short note:

Due to role-based authentication, reviewers can switch between Customer and Admin access by updating the user's role field in MongoDB Compass.