UPDATE complexity_factors 
SET 
  name = 'Active and upcoming projects',
  description = 'How many new initiatives are you driving or planning in the near future — such as CRM implementation, finance updates, integrations, or platform improvements?',
  updated_at = now()
WHERE id = 'projects';