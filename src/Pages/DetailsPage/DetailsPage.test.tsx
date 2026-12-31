/*
 * Testy sprawdzają:
 * - poprawne renderowanie szczegółów książki po pomyślnym załadowaniu danych,
 * - obsługę błędów sieci, braku danych, trybu offline oraz brakującego URL.
 */
// @vitest-environment jsdom
import type { ReactNode } from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import axios from "axios";

import DetailsPage from "./DetailsPage";
import { usePersistDetailsURL } from "hooks";
import { isOffline } from "utils";

const TEST_URL = "https://www.googleapis.com/books/v1/volumes/test-id";

// Mocki zależności
vi.mock("axios", () => ({
    default: vi.fn(),
}));

vi.mock("react-redux", () => ({
    useSelector: vi.fn(),
}));

vi.mock("hooks", () => ({
    usePersistDetailsURL: vi.fn(),
}));

vi.mock("utils", () => ({
    isOffline: vi.fn(),
}));

vi.mock("store/selectors", () => ({
    currentURLSelector: vi.fn(),
}));

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key,
    }),
}));

vi.mock("@mui/material/Fade", () => ({
    default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock("pages/styled", () => ({
    PageContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock("components", () => ({
    LoadingIndicator: () => <div data-testid="loading">Loading</div>,
    ErrorMessage: ({ errorMessage }: { errorMessage: string }) => <div data-testid="error">{errorMessage}</div>,
    NavigationFactory: () => <nav data-testid="navigation" />,
}));

vi.mock("./components", () => ({
    Details: ({ volumeInfo }: { volumeInfo: { title: string } }) => <div data-testid="details">{volumeInfo.title}</div>,
}));

// Przygotowanie komponentu do testów
const renderPage = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    return render(
        <QueryClientProvider client={queryClient}>
            <DetailsPage />
        </QueryClientProvider>
    );
};

describe("DetailsPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        vi.mocked(useSelector).mockReturnValue(TEST_URL as never);
        vi.mocked(usePersistDetailsURL).mockReturnValue(TEST_URL);
        vi.mocked(isOffline).mockReturnValue(false);
    });

    it("renders book details after successful request", async () => {
        vi.mocked(axios).mockResolvedValue({
            data: {
                volumeInfo: {
                    title: "Test book",
                },
            },
        } as never);

        renderPage();

        const details = await screen.findByTestId("details");

        expect(details.textContent).toContain("Test book");
        expect(axios).toHaveBeenCalledWith(TEST_URL);
    });

    it("renders an error when the request fails", async () => {
        vi.mocked(axios).mockRejectedValue(new Error("Network request failed"));

        renderPage();

        const error = await screen.findByTestId("error");

        expect(error.textContent).toContain("Network request failed");
    });

    it("renders loading indicator while the request is pending", () => {
        vi.mocked(axios).mockImplementation(() => new Promise(() => {}) as never);

        renderPage();

        expect(screen.getByTestId("loading")).toBeTruthy();
    });

    it("renders an error when no URL is provided", () => {
        vi.mocked(useSelector).mockReturnValue("" as never);
        vi.mocked(usePersistDetailsURL).mockReturnValue("");

        renderPage();

        expect(screen.getByTestId("error").textContent).toContain("noUrlProvided");

        expect(axios).not.toHaveBeenCalled();
    });

    it("renders an offline error when the application is offline", () => {
        vi.mocked(isOffline).mockReturnValue(true);

        renderPage();

        expect(screen.getByTestId("error").textContent).toContain("noInternetConnection");
    });

    it("does not render details when the response has no volumeInfo", async () => {
        vi.mocked(axios).mockResolvedValue({
            data: {},
        } as never);

        const { container } = renderPage();

        await vi.waitFor(() => {
            expect(axios).toHaveBeenCalledTimes(1);
        });

        expect(container.querySelector('[data-testid="details"]')).toBeNull();
    });
});
