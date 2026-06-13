# Role Selection Page

**Path:** `/auth/role-selection`

## Overview

The role selection page is the entry point for new users to choose their role before registration. It displays all 5 user types (Tenant, Landlord, Food Vendor, Admin, Super Admin) with visual hierarchy emphasizing the most common roles (Tenant and Landlord).

## Requirements

**Validates: Requirements 6.1** - Role-Based Authentication

> THE Nestify_Platform SHALL display a login selection page with options for Tenant, Landlord, Food_Vendor, Admin, and Super_Admin

## Features

### 1. Five User Role Options

All 5 platform roles are displayed with:
- **Tenant**: Find properties and food subscriptions
- **Landlord**: List and manage rental properties  
- **Food Vendor**: Offer meal plans and food subscriptions
- **Admin**: Manage platform content and verify listings
- **Super Admin**: Full platform administration and analytics

### 2. Visual Hierarchy

- **Popular Roles** (Tenant & Landlord):
  - Larger cards spanning 2 columns on desktop
  - Prominent border styling (orange accent)
  - "Popular" badge
  - Larger icons (24x24) and text
  - More padding (p-8 vs p-6)

- **Administrative Roles** (Food Vendor, Admin, Super Admin):
  - Standard card size
  - Consistent styling and spacing

### 3. Accessibility Features

✅ **Keyboard Navigation**
- All cards are focusable with `tabIndex={0}`
- Enter and Space keys trigger role selection
- Proper focus indicators

✅ **ARIA Labels**
- Each card has descriptive `aria-label`
- Icons marked with `aria-hidden="true"`
- Semantic HTML structure (h1, h2, h3 hierarchy)

✅ **Screen Reader Support**
- Proper heading hierarchy
- Descriptive button labels
- Role descriptions read aloud

### 4. Responsive Design

- **Mobile** (< 640px): Single column, stacked cards
- **Tablet** (640px - 1023px): 2 columns
- **Desktop** (≥ 1024px): 4 columns with popular roles spanning 2 columns each

### 5. Interactive Elements

- Smooth hover animations (scale + shadow)
- Gradient colored role icons with role-specific colors
- Click handlers on both card and button
- Visual feedback on interaction

## Routing

When a user selects a role, they are navigated to:

```
/auth/register?role={role-name}
```

**Role URL Mappings:**
- Tenant → `/auth/register?role=tenant`
- Landlord → `/auth/register?role=landlord`
- Food Vendor → `/auth/register?role=food-vendor`
- Admin → `/auth/register?role=admin`
- Super Admin → `/auth/register?role=super-admin`

## Component Structure

```tsx
<RoleSelectionPage>
  <Header>
    - Brand logo (अ)
    - App name (Apnaa Ghar / अपना घर)
    - Login button
  </Header>
  
  <Main>
    <PageHeader>
      - "Choose Your Role" heading
      - Descriptive subheading
    </PageHeader>
    
    <RoleCardsGrid>
      - 5 role cards (Tenant, Landlord, Food Vendor, Admin, Super Admin)
      - Each with icon, title, description, and select button
    </RoleCardsGrid>
    
    <LoginPrompt>
      - "Already have an account?" text
      - Link to /auth/login
    </LoginPrompt>
    
    <BenefitsSection>
      - Why Choose Apnaa Ghar
      - 4 key benefits with icons
    </BenefitsSection>
  </Main>
</RoleSelectionPage>
```

## Testing

### Test Coverage

- ✅ **40 passing tests** across 3 test suites
- Unit tests (`page.test.tsx`)
- Integration tests (`integration.test.tsx`)
- Navigation tests (`navigation.test.tsx`)

### Test Areas

1. **Requirement Validation**: All 5 roles displayed correctly
2. **Visual Hierarchy**: Popular roles properly styled
3. **Routing**: Correct navigation for each role
4. **Accessibility**: Keyboard nav, ARIA labels, focus management
5. **Page Layout**: Complete structure and content
6. **Interactive Behavior**: Click handlers, keyboard events
7. **Navigation Flow**: Proper URL generation and routing
8. **User Experience**: Responsive design, visual feedback

### Running Tests

```bash
# Run all role selection tests
npm test -- src/app/auth/role-selection

# Run specific test file
npm test -- src/app/auth/role-selection/page.test.tsx

# Run with coverage
npm test -- src/app/auth/role-selection --coverage
```

## Design Decisions

### Why Visual Hierarchy?

Tenant and Landlord are the primary user types for the platform. Making them more prominent:
- Guides new users to the most common paths
- Reduces decision fatigue
- Improves conversion rates

### Why Separate Role Selection Page?

Rather than embedding role selection in the registration form:
- Clearer user journey and mental model
- Better mobile experience (focused, less overwhelming)
- Easier to add marketing content and benefits
- Improved SEO with dedicated landing page

### Why Keyboard Navigation?

Full keyboard support ensures:
- Compliance with WCAG accessibility standards
- Better experience for power users
- Support for assistive technologies
- Professional enterprise-grade UX

## Future Enhancements

Potential improvements for future iterations:

1. **Analytics**: Track which roles are selected most frequently
2. **A/B Testing**: Test different layouts and messaging
3. **Personalization**: Remember last selected role
4. **Quick Registration**: Skip role selection if coming from specific marketing pages
5. **Role Recommendations**: Suggest role based on user's context
6. **Tooltips**: Additional info on hover for each role
7. **Video Demos**: Short clips showing each role's dashboard

## Related Pages

- [Registration Page](../register/README.md) - Where users land after selecting a role
- [Login Page](../login/README.md) - For returning users
- [Home Page](../../page.tsx) - Entry point to the platform

## Spec References

- **Task**: 13.1 Build role selection page (/auth/role-selection)
- **Requirement**: 6.1 Role selection display
- **Design**: Role selection UI specifications
- **Tasks File**: `.kiro/specs/nestify-platform/tasks.md`
