-- Insert test users
INSERT INTO users (auth0_id, email, name, picture) VALUES
('auth0|user1', 'john@example.com', 'John Doe', 'https://i.pravatar.cc/150?img=1'),
('auth0|user2', 'jane@example.com', 'Jane Smith', 'https://i.pravatar.cc/150?img=2')
ON CONFLICT (email) DO NOTHING;

-- Insert shopping list board
INSERT INTO boards (name, board_type, description) VALUES
('Family Shopping List', 'CHECKLIST', 'Shared grocery list for the household')
RETURNING id;

-- Get the board ID (you'll need to replace this with the actual ID after running the above)
-- Let's assume board_id = 1 for this example

-- Insert user-board relationships (both users can edit)
INSERT INTO user_boards (user_id, board_id, role) VALUES
(1, 1, 'OWNER'),   -- John is owner
(2, 1, 'EDITOR');  -- Jane can edit

INSERT INTO board_categories (board_id, name) VALUES
(1, 'Produce'),
(1, 'Dairy'),
(1, 'Pantry'),
(1, 'Meat & Seafood')
ON CONFLICT (board_id, normalized_name) DO NOTHING;

-- Insert shopping list items with categories
INSERT INTO board_categories (board_id, name)
SELECT 1, defaults.name
FROM (
  VALUES
    ('Fruit'),
    ('Vegetables'),
    ('Bakery'),
    ('Cereals, Grains and Pulses'),
    ('Tinned Food'),
    ('Dairy Products'),
    ('Meat'),
    ('Fish and Seafood'),
    ('Beverages'),
    ('Condiments'),
    ('Confectionery'),
    ('Domestic Supplies'),
    ('Oils and Vinegars'),
    ('Baking Supplies'),
    ('Snacks'),
    ('Toiletries'),
    ('Kitchen'),
    ('Domestic'),
    ('Pharmacy'),
    ('Other')
) AS defaults(name)
ON CONFLICT (board_id, normalized_name) DO NOTHING;

INSERT INTO items (board_id, name, details, is_checked, category_id, created_by) VALUES
-- Produce
(1, 'Apples', '2 lbs, Gala or Honeycrisp', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'produce'), 1),
(1, 'Bananas', '1 bunch', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'produce'), 1),
(1, 'Lettuce', 'Romaine, 1 head', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'produce'), 2),
(1, 'Tomatoes', '4-5 medium', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'produce'), 1),
(1, 'Carrots', '1 bag, baby carrots', true, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'produce'), 2),

-- Dairy
(1, 'Milk', '1 gallon, 2%', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'dairy'), 1),
(1, 'Eggs', '1 dozen, large', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'dairy'), 2),
(1, 'Cheese', 'Cheddar, 1 lb block', true, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'dairy'), 1),
(1, 'Yogurt', 'Greek, plain, 32 oz', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'dairy'), 2),

-- Pantry
(1, 'Bread', 'Whole wheat, 1 loaf', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'pantry'), 1),
(1, 'Pasta', 'Penne, 1 lb', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'pantry'), 2),
(1, 'Rice', 'Jasmine, 5 lb bag', true, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'pantry'), 1),
(1, 'Olive Oil', 'Extra virgin, 16 oz', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'pantry'), 2),

-- Meat & Seafood
(1, 'Chicken Breast', '2 lbs, boneless skinless', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'meat & seafood'), 1),
(1, 'Ground Beef', '1 lb, 85/15', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'meat & seafood'), 2),
(1, 'Salmon', '2 fillets, fresh', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'meat & seafood'), 1),

-- Snacks
(1, 'Potato Chips', 'Family size bag', true, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'snacks'), 2),
(1, 'Granola Bars', '1 box, variety pack', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'snacks'), 1),
(1, 'Almonds', '1 lb, roasted unsalted', false, (SELECT id FROM board_categories WHERE board_id = 1 AND normalized_name = 'snacks'), 2);