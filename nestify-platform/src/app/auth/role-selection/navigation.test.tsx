/**
 * Navigation tests for Role Selection Page
 * 
 * **Validates: Requirements 6.1**
 * 
 * These tests verify that the role selection page properly routes users
 * to the appropriate registration pages with the correct role parameters.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import { useRouter } from "next/navigation";
import RoleSelectionPage from "./page";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

// Mock next/link
jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>;
  };
});

describe("Role Selection - Navigation Flow", () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  describe("Registration Flow Routing", () => {
    it("should route all roles to /auth/register with appropriate role parameter", () => {
      render(<RoleSelectionPage />);

      const roleRouteMappings = [
        { name: /select tenant role/i, expectedRoute: "/auth/register?role=tenant" },
        { name: /select landlord role/i, expectedRoute: "/auth/register?role=landlord" },
        { name: /select food vendor role/i, expectedRoute: "/auth/register?role=food-vendor" },
        { name: /select admin role/i, expectedRoute: "/auth/register?role=admin" },
        { name: /select super admin role/i, expectedRoute: "/auth/register?role=super-admin" },
      ];

      roleRouteMappings.forEach((mapping) => {
        mockPush.mockClear();
        const roleCard = screen.getByRole("button", { name: mapping.name });
        fireEvent.click(roleCard);
        expect(mockPush).toHaveBeenCalledWith(mapping.expectedRoute);
      });
    });

    it("should maintain consistent role naming convention in URLs", () => {
      render(<RoleSelectionPage />);

      // Check that URLs use kebab-case consistently
      const foodVendorCard = screen.getByRole("button", { name: /select food vendor role/i });
      fireEvent.click(foodVendorCard);
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining("food-vendor"));

      mockPush.mockClear();
      const superAdminCard = screen.getByRole("button", { name: /select super admin role/i });
      fireEvent.click(superAdminCard);
      expect(mockPush).toHaveBeenCalledWith(expect.stringContaining("super-admin"));
    });
  });

  describe("Navigation Links", () => {
    it("should provide link back to home page", () => {
      render(<RoleSelectionPage />);

      const homeLink = screen.getByRole("link", { name: /apnaa ghar अपना घर/i });
      expect(homeLink).toHaveAttribute("href", "/");
    });

    it("should provide links to login page", () => {
      render(<RoleSelectionPage />);

      const loginLinks = screen.getAllByRole("link", { name: /login/i });
      loginLinks.forEach((link) => {
        expect(link).toHaveAttribute("href", "/auth/login");
      });
    });
  });

  describe("User Experience Flow", () => {
    it("should allow user to select any role without prerequisites", () => {
      render(<RoleSelectionPage />);

      // All role buttons should be immediately clickable
      const roleButtons = screen.getAllByRole("button", { name: /select .* role/i });
      
      roleButtons.forEach((button) => {
        expect(button).not.toBeDisabled();
        expect(button).not.toHaveAttribute("aria-disabled", "true");
      });
    });

    it("should provide clear visual feedback for interactive elements", () => {
      const { container } = render(<RoleSelectionPage />);

      // All cards should have cursor pointer
      const cards = container.querySelectorAll('[role="button"]');
      cards.forEach((card) => {
        expect(card.className).toContain("cursor-pointer");
      });
    });

    it("should handle rapid role selection clicks gracefully", () => {
      render(<RoleSelectionPage />);

      const tenantCard = screen.getByRole("button", { name: /select tenant role/i });
      
      // Simulate rapid clicks
      fireEvent.click(tenantCard);
      fireEvent.click(tenantCard);
      fireEvent.click(tenantCard);

      // Should have called router.push for each click
      expect(mockPush).toHaveBeenCalledTimes(3);
      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=tenant");
    });
  });

  describe("Alternative Navigation Methods", () => {
    it("should navigate when using the dedicated Select button", () => {
      render(<RoleSelectionPage />);

      const selectButton = screen.getByRole("button", { name: /^select landlord$/i });
      fireEvent.click(selectButton);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=landlord");
    });

    it("should navigate via keyboard Enter key on card", () => {
      render(<RoleSelectionPage />);

      const adminCard = screen.getByRole("button", { name: /select admin role/i });
      fireEvent.keyDown(adminCard, { key: "Enter", code: "Enter" });

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=admin");
    });

    it("should navigate via keyboard Space key on card", () => {
      render(<RoleSelectionPage />);

      const foodVendorCard = screen.getByRole("button", { name: /select food vendor role/i });
      fireEvent.keyDown(foodVendorCard, { key: " ", code: "Space" });

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=food-vendor");
    });
  });
});
