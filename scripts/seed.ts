import 'dotenv/config';
import { pool } from '@/src/shared/lib/db';
import { seedBoardCategories } from '@/src/entities/category/api/categoryRepository';

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insert test users
    await client.query(`
      INSERT INTO users (auth0_id, email, name, picture) VALUES
      ('auth0|user1', 'john@example.com', 'John Doe', 'https://i.pravatar.cc/150?img=1'),
      ('auth0|user2', 'jane@example.com', 'Jane Smith', 'https://i.pravatar.cc/150?img=2')
      ON CONFLICT (email) DO NOTHING
    `);

    // Insert shopping list board
    const boardResult = await client.query(`
      INSERT INTO boards (name, board_type, description) VALUES
      ('Family Shopping List', 'CHECKLIST', 'Shared grocery list for the household')
      RETURNING id
    `);

    const boardId = boardResult.rows[0].id;
    await seedBoardCategories(client, String(boardId));
    await client.query(
      `INSERT INTO board_categories (board_id, name)
       SELECT $1, name
       FROM unnest($2::text[]) AS extras(name)
       ON CONFLICT (board_id, normalized_name) DO NOTHING`,
      [boardId, ['Produce', 'Dairy', 'Pantry', 'Meat & Seafood']]
    );

    // Get user IDs
    const userResult = await client.query(`
      SELECT id FROM users WHERE email IN ('john@example.com', 'jane@example.com')
      ORDER BY email
    `);

    const [janeId, johnId] = userResult.rows.map((row) => row.id);

    // Insert user-board relationships
    await client.query(
      `
      INSERT INTO user_boards (user_id, board_id, role) VALUES
      ($1, $2, 'OWNER'),
      ($3, $2, 'EDITOR')
    `,
      [johnId, boardId, janeId]
    );

    // Insert shopping list items
    await client.query(
      `WITH sample_items(name, details, is_checked, category, created_by) AS (
         VALUES
           ('Apples', '2 lbs, Gala or Honeycrisp', false, 'Produce', $2::integer),
           ('Bananas', '1 bunch', false, 'Produce', $2::integer),
           ('Lettuce', 'Romaine, 1 head', false, 'Produce', $3::integer),
           ('Tomatoes', '4-5 medium', false, 'Produce', $2::integer),
           ('Carrots', '1 bag, baby carrots', true, 'Produce', $3::integer),
           ('Milk', '1 gallon, 2%', false, 'Dairy', $2::integer),
           ('Eggs', '1 dozen, large', false, 'Dairy', $3::integer),
           ('Cheese', 'Cheddar, 1 lb block', true, 'Dairy', $2::integer),
           ('Yogurt', 'Greek, plain, 32 oz', false, 'Dairy', $3::integer),
           ('Bread', 'Whole wheat, 1 loaf', false, 'Pantry', $2::integer),
           ('Pasta', 'Penne, 1 lb', false, 'Pantry', $3::integer),
           ('Rice', 'Jasmine, 5 lb bag', true, 'Pantry', $2::integer),
           ('Olive Oil', 'Extra virgin, 16 oz', false, 'Pantry', $3::integer),
           ('Chicken Breast', '2 lbs, boneless skinless', false, 'Meat & Seafood', $2::integer),
           ('Ground Beef', '1 lb, 85/15', false, 'Meat & Seafood', $3::integer),
           ('Salmon', '2 fillets, fresh', false, 'Meat & Seafood', $2::integer),
           ('Potato Chips', 'Family size bag', true, 'Snacks', $3::integer),
           ('Granola Bars', '1 box, variety pack', false, 'Snacks', $2::integer),
           ('Almonds', '1 lb, roasted unsalted', false, 'Snacks', $3::integer)
       )
       INSERT INTO items (board_id, name, details, is_checked, category_id, created_by)
       SELECT $1, sample.name, sample.details, sample.is_checked, category.id, sample.created_by
       FROM sample_items sample
       INNER JOIN board_categories category
         ON category.board_id = $1
        AND category.normalized_name = lower(sample.category)`,
      [boardId, johnId, janeId]
    );

    await client.query('COMMIT');
    // console.log('✅ Database seeded successfully!');
    // console.log(`📋 Board ID: ${boardId}`);
    // console.log(`👤 John ID: ${johnId}`);
    // console.log(`👤 Jane ID: ${janeId}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
