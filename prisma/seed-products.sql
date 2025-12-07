-- Seed Products Data
-- Run this in Supabase SQL Editor after creating tables

INSERT INTO "Product" (id, name, bank, type, rate_apr, min_income, min_credit_score, tenure_min_months, tenure_max_months, processing_fee_pct, prepayment_allowed, disbursal_speed, docs_level, summary, faq, terms, "createdAt", "updatedAt")
VALUES
('1', 'HDFC Personal Loan', 'HDFC Bank', 'personal', 10.5, 30000, 750, 12, 60, 1.5, true, '24 Hours', 'Standard', 'Low interest rate for salaried individuals.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('2', 'SBI Home Loan', 'SBI', 'home', 8.4, 50000, 700, 60, 240, 0.5, false, '7 Days', 'High', 'Affordable home loans.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('3', 'Axis Education Loan', 'Axis Bank', 'education', 9.0, 10000, 650, 24, 84, 0, true, '48 Hours', 'Standard', 'Flexible repayment for students.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('4', 'ICICI Car Loan', 'ICICI Bank', 'vehicle', 12.0, 40000, 720, 12, 60, 1.0, true, '24 Hours', 'Low', 'Drive your dream car.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('5', 'Kotak Personal Loan', 'Kotak', 'personal', 11.0, 25000, 700, 12, 48, 2.0, true, 'Instant', 'None', 'Instant personal loan.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('6', 'PNB Home Loan', 'Punjab National Bank', 'home', 8.75, 45000, 680, 60, 300, 0.75, true, '5 Days', 'High', 'Competitive rates for home buyers with flexible tenure options.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('7', 'Yes Bank Business Loan', 'Yes Bank', 'business', 13.5, 100000, 750, 12, 60, 2.5, true, '3 Days', 'Standard', 'Quick business loans for entrepreneurs and SMEs.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('8', 'Federal Bank Gold Loan', 'Federal Bank', 'gold', 11.5, 15000, 600, 6, 36, 1.0, true, 'Same Day', 'Minimal', 'Secure loan against gold with minimal documentation.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('9', 'IDFC First Personal Loan', 'IDFC First Bank', 'personal', 10.75, 20000, 680, 12, 60, 1.5, true, '24 Hours', 'Low', 'Fast approval personal loans with competitive interest rates.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('10', 'Canara Bank Education Loan', 'Canara Bank', 'education', 8.9, 0, 650, 12, 120, 0, true, '7 Days', 'Standard', 'Student-friendly education loans with moratorium period.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('11', 'Bajaj Finserv Two-Wheeler Loan', 'Bajaj Finserv', 'vehicle', 14.0, 18000, 650, 12, 48, 1.5, true, 'Instant', 'Low', 'Quick two-wheeler financing with instant approval.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('12', 'Union Bank Home Loan', 'Union Bank', 'home', 8.6, 40000, 700, 60, 300, 0.5, false, '10 Days', 'High', 'Affordable home loans with government benefits.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('13', 'Standard Chartered Personal Loan', 'Standard Chartered', 'personal', 11.25, 50000, 750, 12, 60, 2.0, true, '48 Hours', 'Standard', 'Premium personal loans for high-income individuals.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('14', 'Bank of Baroda Car Loan', 'Bank of Baroda', 'vehicle', 11.8, 30000, 700, 12, 84, 1.2, true, '3 Days', 'Standard', 'Flexible car loan with extended repayment period.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW()),
('15', 'HDFC Credit Line', 'HDFC Bank', 'credit_line', 12.5, 60000, 750, 12, 60, 1.0, true, 'Instant', 'Low', 'Revolving credit line with flexible usage and repayment.', '[]'::jsonb, '{}'::jsonb, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

