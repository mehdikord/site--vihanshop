-- Add the requested storefront category as a real root in the catalog tree.
-- It reuses the drinkware image and groups the existing product categories under it.
UPDATE `categories`
SET `sort_order` = `sort_order` + 1
WHERE `parent_id` IS NULL
  AND `sort_order` >= 2
  AND `slug` <> 'mugs-travel-mugs-water-flasks';

INSERT INTO `categories` (
    `parent_id`,
    `image_id`,
    `name`,
    `slug`,
    `tagline`,
    `tone`,
    `sort_order`,
    `is_active`
)
VALUES (
    NULL,
    (SELECT drinkware.`image_id` FROM (SELECT `image_id` FROM `categories` WHERE `slug` = 'drinkware' LIMIT 1) AS drinkware),
    'ماگ، تراول ماگ و قمقمه',
    'mugs-travel-mugs-water-flasks',
    'ماگ، تراول ماگ و قمقمه برای خانه، محل کار و همراه داشتن نوشیدنی',
    'bg-sand',
    2,
    TRUE
)
ON DUPLICATE KEY UPDATE
    `name` = 'ماگ، تراول ماگ و قمقمه',
    `tagline` = 'ماگ، تراول ماگ و قمقمه برای خانه، محل کار و همراه داشتن نوشیدنی',
    `sort_order` = 2,
    `is_active` = TRUE;

UPDATE `categories` AS child
INNER JOIN `categories` AS parent
    ON parent.`slug` = 'mugs-travel-mugs-water-flasks'
SET child.`parent_id` = parent.`id`
WHERE child.`slug` IN ('mugs', 'travel-mugs', 'water-flasks');
