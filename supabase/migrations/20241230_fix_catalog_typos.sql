-- Fix leftover catalog name typos. Live products table is the source the app reads.
-- Run this in the SQL Editor. New projects that re-run seed.sql after this change can skip it.

update public.products
set name_km = 'សាច់ជ្រូកស្រែ សាច់បីជាន់(Pork belly)'
where id = 'free-range-pork-belly';

update public.products
set name_km = 'ភ្លៅវែងអត់ឆ្អឹង(Long thigh boneless)'
where id = 'boneless-chicken-whole-leg';

update public.products
set name_km = 'អំបិលម៉ត់ធម្មជាតិ 1000g'
where id = 'natural-fine-salt';
