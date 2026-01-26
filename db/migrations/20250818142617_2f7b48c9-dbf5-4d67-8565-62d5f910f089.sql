-- Grant admin role to the current user
-- Replace with actual user ID - for now using the user ID from user_roles table
INSERT INTO public.user_roles (user_id, role) 
VALUES ('27085b31-82c5-4c5f-a450-21609dbe42a7', 'admin'::app_role)
ON CONFLICT (user_id, role) DO NOTHING;