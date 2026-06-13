/**
 * Integration tests for Role Selection Page
 * 
 * **Validates: Requirements 6.1**
 * 
 * These tests verify the role selection page integration with Next.js routing
 * and ensure all 5 user roles are properly displayed and functional.
 */

import { render, screen } from "@testing-library/react";
import RoleSelectionPage from "./page";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    push: jest.fn(),
  })),
}));

// Mock next/link
jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
});

describe("Role Selection Page - Integration Tests", () => {
  it("should render the complete page without errors", () => {
    const { container } = render(<RoleSelectionPage />);
    expect(container).toBeInTheDocument();
  });

  it("should display all required sections for a complete user experience", () => {
    render(<RoleSelectionPage />);

    // Header with branding
    expect(screen.getByText("Apnaa Ghar")).toBeInTheDocument();
    expect(screen.getByText("अपना घर")).toBeInTheDocument();

    // Main heading and description
    expect(screen.getByText("Choose Your Role")).toBeInTheDocument();
    expect(
      screen.getByText(/select how you want to use apnaa ghar to get started/i)
    ).toBeInTheDocument();

    // All 5 roles
    expect(screen.getByText("Tenant")).toBeInTheDocument();
    expect(screen.getByText("Landlord")).toBeInTheDocument();
    expect(screen.getByText("Food Vendor")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByText("Super Admin")).toBeInTheDocument();

    // Benefits section
    expect(screen.getByText(/why choose apnaa ghar\?/i)).toBeInTheDocument();

    // Login link
    expect(screen.getByText(/already have an account\?/i)).toBeInTheDocument();
    expect(screen.getByText(/login here/i)).toBeInTheDocument();
  });

  it("should have proper document structure for SEO and accessibility", () => {
    const { container } = render(<RoleSelectionPage />);

    // Check for proper heading hierarchy
    const h1Elements = container.querySelectorAll("h1");
    expect(h1Elements.length).toBe(1);
    expect(h1Elements[0]).toHaveTextContent("Choose Your Role");

    const h2Elements = container.querySelectorAll("h2");
    expect(h2Elements.length).toBeGreaterThanOrEqual(1);

    const h3Elements = container.querySelectorAll("h3");
    expect(h3Elements.length).toBe(5); // One for each role
  });

  it("should have all interactive elements accessible via keyboard", () => {
    render(<RoleSelectionPage />);

    // All role cards should be focusable
    const roleButtons = screen.getAllByRole("button", { name: /select .* role/i });
    expect(roleButtons.length).toBe(5);

    roleButtons.forEach((button) => {
      expect(button).toHaveAttribute("tabIndex", "0");
    });
  });

  it("should display visual hierarchy with prominent popular roles", () => {
    const { container } = render(<RoleSelectionPage />);

    // Check for popular badges
    const popularBadges = screen.getAllByText(/⭐ Popular/i);
    expect(popularBadges.length).toBe(2);

    // Verify Tenant and Landlord are marked as popular
    const tenantCard = screen.getByRole("button", { name: /select tenant role/i });
    const landlordCard = screen.getByRole("button", { name: /select landlord role/i });

    // Both should have the popular styling (border class)
    expect(tenantCard.className).toContain("border-2");
    expect(landlordCard.className).toContain("border-2");
  });

  it("should have consistent color scheme and branding", () => {
    const { container } = render(<RoleSelectionPage />);

    // Check for gradient background
    const mainDiv = container.querySelector("div.min-h-screen");
    expect(mainDiv?.className).toContain("bg-gradient-to-br");

    // Check for branded header
    const logo = container.querySelector("div.bg-gradient-to-br.from-orange-500");
    expect(logo).toBeInTheDocument();
  });
});
