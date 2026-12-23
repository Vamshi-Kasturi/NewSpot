import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "./App";

describe("NewSpot Application", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    localStorage.clear();
    global.fetch = jest.fn(() => Promise.reject(new Error("Network disabled in test")));
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders NewSpot header, categories, ticker, single h1, and curated fallback stories", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Today's General Headlines/i
    );
    expect(screen.getByText(/BREAKING/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText(/Global Climate Summit Concludes/i)
      ).toBeInTheDocument();
    });
  });

  test("navigates between category routes and updates SEO title and canonical URL", async () => {
    render(<App />);

    const techLink = screen.getAllByRole("link", { name: /Technology/i })[0];
    fireEvent.click(techLink);

    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        /Today's Tech Headlines/i
      );
    });

    expect(document.title).toBe("Technology & AI News — NewSpot");
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")
    ).toBe("https://newspot.vercel.app/tech");
  });

  test("toggles dark/light theme and bookmarks articles into Saved view", async () => {
    render(<App />);

    const themeBtn = screen.getByRole("button", { name: /Toggle theme/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /Bookmark article/i }).length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getAllByRole("button", { name: /Bookmark article/i })[0]);

    const savedLink = screen.getByTitle(/Saved Bookmarks/i);
    fireEvent.click(savedLink);

    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Saved Articles/i);
    });
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content")
    ).toBe("noindex, follow");
  });
});
