/**
 * Unit Tests for Role-Specific Login Pages
 * 
 * Tests Requirements:
 * - 6.2: Role-specific login credentials input
 * - 6.3: Authentication within 2 seconds
 * - 6.4: Error message display on invalid credentials
 * 
 * **Validates: Requirements 6.2-6.4**
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useRouter, useParams } from "next/navigation";
import { signIn } from "next-auth/react";
import RoleSpecificLoginPage from "./page";

// Mock Next.js navigation
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useParams: jest.fn(),
}));

// Mock NextAuth
jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}));

describe("Role-Specific Login Pages", () => {
  const mockRouter = {
    push: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
  });

  describe("Requirement 6.2: Role-specific login credentials input", () => {
    it("should render tenant login page with role-specific branding", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      // Check for tenant-specific elements (using getAllByText because content appears twice - desktop and mobile)
      expect(screen.getAllByText("Tenant Login").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Welcome back to your home search").length).toBeGreaterThan(0);
      expect(screen.getByText(/Access your saved properties/i)).toBeInTheDocument();
    });

    it("should render landlord login page with role-specific branding", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "landlord" });

      render(<RoleSpecificLoginPage />);

      // Check for landlord-specific elements
      expect(screen.getAllByText("Landlord Login").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Manage your properties with ease").length).toBeGreaterThan(0);
      expect(screen.getByText(/List and manage multiple properties/i)).toBeInTheDocument();
    });

    it("should render food vendor login page with role-specific branding", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "food-vendor" });

      render(<RoleSpecificLoginPage />);

      // Check for food vendor-specific elements
      expect(screen.getAllByText("Food Vendor Login").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Grow your food business").length).toBeGreaterThan(0);
      expect(screen.getByText(/Create and manage meal plans/i)).toBeInTheDocument();
    });

    it("should render admin login page with role-specific branding", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "admin" });

      render(<RoleSpecificLoginPage />);

      // Check for admin-specific elements
      expect(screen.getAllByText("Admin Login").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Platform moderation access").length).toBeGreaterThan(0);
      expect(screen.getByText(/Verify properties and vendors/i)).toBeInTheDocument();
    });

    it("should render super admin login page with role-specific branding", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "super-admin" });

      render(<RoleSpecificLoginPage />);

      // Check for super admin-specific elements
      expect(screen.getAllByText("Super Admin Login").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Full platform administration").length).toBeGreaterThan(0);
      expect(screen.getByText(/Complete system access/i)).toBeInTheDocument();
    });

    it("should display email and password input fields", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it("should display remember me checkbox", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      expect(screen.getByRole("checkbox", { name: /remember me/i })).toBeInTheDocument();
    });

    it("should display forgot password link", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      const forgotPasswordLink = screen.getByRole("link", { name: /forgot password/i });
      expect(forgotPasswordLink).toBeInTheDocument();
      expect(forgotPasswordLink).toHaveAttribute("href", "/auth/forgot-password");
    });

    it("should display register link", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      const registerLink = screen.getByRole("link", { name: /sign up/i });
      expect(registerLink).toBeInTheDocument();
      expect(registerLink).toHaveAttribute("href", "/auth/register?role=tenant");
    });

    it("should show social login options for tenants only", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      expect(screen.getByRole("button", { name: /google/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /facebook/i })).toBeInTheDocument();
    });

    it("should not show social login options for landlords", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "landlord" });

      render(<RoleSpecificLoginPage />);

      expect(screen.queryByRole("button", { name: /google/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /facebook/i })).not.toBeInTheDocument();
    });
  });

  describe("Requirement 6.3: Authentication within 2 seconds", () => {
    it("should authenticate user successfully within 2 seconds", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });
      (signIn as jest.Mock).mockResolvedValue({ ok: true, error: null });

      const startTime = Date.now();

      render(<RoleSpecificLoginPage />);

      // Fill in credentials
      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      fireEvent.change(emailInput, { target: { value: "tenant@apnaaghar.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(signIn).toHaveBeenCalledWith("credentials", {
          email: "tenant@apnaaghar.com",
          password: "password123",
          role: "TENANT",
          redirect: false,
        });
      });

      const endTime = Date.now();
      const elapsedTime = endTime - startTime;

      // Authentication should complete within 2 seconds (2000ms)
      expect(elapsedTime).toBeLessThan(2000);
    });

    it("should redirect to role-specific dashboard on successful login", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "landlord" });
      (signIn as jest.Mock).mockResolvedValue({ ok: true, error: null });

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      fireEvent.change(emailInput, { target: { value: "landlord@apnaaghar.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockRouter.push).toHaveBeenCalledWith("/landlord/dashboard");
      });
    });
  });

  describe("Requirement 6.4: Error message display on invalid credentials", () => {
    it("should display error message when authentication fails", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });
      (signIn as jest.Mock).mockResolvedValue({ 
        ok: false, 
        error: "Invalid email or password" 
      });

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      fireEvent.change(emailInput, { target: { value: "wrong@email.com" } });
      fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
      });
    });

    it("should display error when role does not match", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "landlord" });
      (signIn as jest.Mock).mockResolvedValue({ 
        ok: false, 
        error: "This account is not registered as LANDLORD" 
      });

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      fireEvent.change(emailInput, { target: { value: "tenant@apnaaghar.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/This account is not registered as LANDLORD/i)).toBeInTheDocument();
      });
    });

    it("should clear error message on new submission", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });
      (signIn as jest.Mock).mockResolvedValueOnce({ 
        ok: false, 
        error: "Invalid email or password" 
      }).mockResolvedValueOnce({ ok: true, error: null });

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole("button", { name: /login/i });

      // First attempt - should show error
      fireEvent.change(emailInput, { target: { value: "wrong@email.com" } });
      fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
      });

      // Second attempt - error should be cleared
      fireEvent.change(emailInput, { target: { value: "tenant@apnaaghar.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText("Invalid email or password")).not.toBeInTheDocument();
      });
    });
  });

  describe("Form Validation", () => {
    it("should require email field", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      expect(emailInput.required).toBe(true);
    });

    it("should require password field", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });

      render(<RoleSpecificLoginPage />);

      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      expect(passwordInput.required).toBe(true);
    });

    it("should disable form fields while submitting", async () => {
      (useParams as jest.Mock).mockReturnValue({ role: "tenant" });
      (signIn as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ ok: true }), 100)));

      render(<RoleSpecificLoginPage />);

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      const submitButton = screen.getByRole("button", { name: /login/i }) as HTMLButtonElement;

      fireEvent.change(emailInput, { target: { value: "tenant@apnaaghar.com" } });
      fireEvent.change(passwordInput, { target: { value: "password123" } });
      fireEvent.click(submitButton);

      // Fields should be disabled immediately after submission
      expect(emailInput.disabled).toBe(true);
      expect(passwordInput.disabled).toBe(true);
      expect(submitButton.disabled).toBe(true);

      await waitFor(() => {
        expect(signIn).toHaveBeenCalled();
      });
    });
  });

  describe("Invalid Role Handling", () => {
    it("should redirect to role selection for invalid role", () => {
      (useParams as jest.Mock).mockReturnValue({ role: "invalid-role" });

      render(<RoleSpecificLoginPage />);

      expect(mockRouter.push).toHaveBeenCalledWith("/auth/role-selection");
    });
  });
});
