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

describe("RoleSelectionPage", () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  describe("Requirement 6.1: Display role selection page", () => {
    it("should display all 5 user role options", () => {
      render(<RoleSelectionPage />);

      // Verify all 5 roles are displayed
      expect(screen.getByRole("button", { name: /select tenant role/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /select landlord role/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /select food vendor role/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /select admin role/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /select super admin role/i })).toBeInTheDocument();
    });

    it("should display Tenant role with correct information", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Tenant")).toBeInTheDocument();
      expect(screen.getByText(/find your perfect home and food subscriptions/i)).toBeInTheDocument();
    });

    it("should display Landlord role with correct information", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Landlord")).toBeInTheDocument();
      expect(screen.getByText(/list and manage your rental properties/i)).toBeInTheDocument();
    });

    it("should display Food Vendor role with correct information", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Food Vendor")).toBeInTheDocument();
      expect(screen.getByText(/offer meal plans and food subscriptions/i)).toBeInTheDocument();
    });

    it("should display Admin role with correct information", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Admin")).toBeInTheDocument();
      expect(screen.getByText(/manage platform content and verify listings/i)).toBeInTheDocument();
    });

    it("should display Super Admin role with correct information", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Super Admin")).toBeInTheDocument();
      expect(screen.getByText(/full platform administration and analytics/i)).toBeInTheDocument();
    });
  });

  describe("Visual Hierarchy", () => {
    it("should mark Tenant and Landlord as popular roles", () => {
      render(<RoleSelectionPage />);

      const popularBadges = screen.getAllByText(/⭐ Popular/i);
      expect(popularBadges).toHaveLength(2);
    });
  });

  describe("Role Selection Routing", () => {
    it("should navigate to tenant registration when tenant card is clicked", () => {
      render(<RoleSelectionPage />);

      const tenantCard = screen.getByRole("button", { name: /select tenant role/i });
      fireEvent.click(tenantCard);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=tenant");
    });

    it("should navigate to landlord registration when landlord card is clicked", () => {
      render(<RoleSelectionPage />);

      const landlordCard = screen.getByRole("button", { name: /select landlord role/i });
      fireEvent.click(landlordCard);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=landlord");
    });

    it("should navigate to food vendor registration when food vendor card is clicked", () => {
      render(<RoleSelectionPage />);

      const foodVendorCard = screen.getByRole("button", { name: /select food vendor role/i });
      fireEvent.click(foodVendorCard);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=food-vendor");
    });

    it("should navigate to admin registration when admin card is clicked", () => {
      render(<RoleSelectionPage />);

      const adminCard = screen.getByRole("button", { name: /select admin role/i });
      fireEvent.click(adminCard);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=admin");
    });

    it("should navigate to super admin registration when super admin card is clicked", () => {
      render(<RoleSelectionPage />);

      const superAdminCard = screen.getByRole("button", { name: /select super admin role/i });
      fireEvent.click(superAdminCard);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=super-admin");
    });

    it("should navigate when the Select button inside card is clicked", () => {
      render(<RoleSelectionPage />);

      const selectButton = screen.getByRole("button", { name: /select tenant$/i });
      fireEvent.click(selectButton);

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=tenant");
    });
  });

  describe("Accessibility", () => {
    it("should support keyboard navigation with Enter key", () => {
      render(<RoleSelectionPage />);

      const tenantCard = screen.getByRole("button", { name: /select tenant role/i });
      fireEvent.keyDown(tenantCard, { key: "Enter", code: "Enter" });

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=tenant");
    });

    it("should support keyboard navigation with Space key", () => {
      render(<RoleSelectionPage />);

      const landlordCard = screen.getByRole("button", { name: /select landlord role/i });
      fireEvent.keyDown(landlordCard, { key: " ", code: "Space" });

      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=landlord");
    });

    it("should have proper ARIA labels for all role cards", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByLabelText(/select tenant role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/select landlord role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/select food vendor role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/select admin role/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/select super admin role/i)).toBeInTheDocument();
    });

    it("should make all role cards keyboard focusable", () => {
      render(<RoleSelectionPage />);

      const cards = screen.getAllByRole("button", { name: /select .* role/i });
      cards.forEach((card) => {
        expect(card).toHaveAttribute("tabIndex", "0");
      });
    });
  });

  describe("Page Layout and Content", () => {
    it("should display the page heading", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText("Choose Your Role")).toBeInTheDocument();
    });

    it("should display the page description", () => {
      render(<RoleSelectionPage />);

      expect(
        screen.getByText(/select how you want to use apnaa ghar to get started/i)
      ).toBeInTheDocument();
    });

    it("should display link to login page", () => {
      render(<RoleSelectionPage />);

      const loginLink = screen.getByText(/login here/i);
      expect(loginLink).toBeInTheDocument();
      expect(loginLink.closest("a")).toHaveAttribute("href", "/auth/login");
    });

    it("should display back navigation to home", () => {
      render(<RoleSelectionPage />);

      const backLink = screen.getByRole("link", { name: /apnaa ghar अपना घर/i });
      expect(backLink).toHaveAttribute("href", "/");
    });

    it("should display platform benefits section", () => {
      render(<RoleSelectionPage />);

      expect(screen.getByText(/why choose apnaa ghar\?/i)).toBeInTheDocument();
      expect(screen.getByText(/verified properties/i)).toBeInTheDocument();
      expect(screen.getByText(/quality food options/i)).toBeInTheDocument();
      expect(screen.getByText(/direct communication/i)).toBeInTheDocument();
      expect(screen.getByText(/trusted platform/i)).toBeInTheDocument();
    });
  });

  describe("Interactive Behavior", () => {
    it("should not navigate when clicking card if prevented", () => {
      render(<RoleSelectionPage />);

      const selectButton = screen.getByRole("button", { name: /select tenant$/i });
      
      // Simulate stopPropagation by clicking the button directly
      fireEvent.click(selectButton);

      // Should still navigate (button click calls handleRoleSelect)
      expect(mockPush).toHaveBeenCalledWith("/auth/register?role=tenant");
    });

    it("should handle keyboard navigation correctly and prevent default", () => {
      render(<RoleSelectionPage />);

      const tenantCard = screen.getByRole("button", { name: /select tenant role/i });
      
      const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true });
      const preventDefaultSpy = jest.spyOn(event, "preventDefault");
      
      fireEvent(tenantCard, event);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });
  });
});
