import { lazy, Suspense } from 'react';

// Import components from correct paths
const StadiumDetail = lazy(() => import("../../../pages/admin/stadium/StadiumDetail")); // For stadium list view
const StadiumDetailPage = lazy(() => import("@/pages/admin/stadium/StadiumDetailPage")); // For stadium detail view
const StadiumSeatConfigPage = lazy(() => import("../../../pages/admin/stadium/StadiumSeatConfigPage")); // For seat configuration
const AddStadiumPage = lazy(() => import("../../../pages/admin/stadium/AddPage")); // Renamed for clarity
const StadiumSectionAddPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionAddPage")); // For section management base
const StadiumSectionDetailPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionDetailPage")); // Current component name, might be confusing, but keeping for now.
const StadiumSectionModifyPage = lazy(() => import("../../../pages/admin/stadium/StadiumSectionModifyPage")); // For section modification

const LoadingFallback = () => <div className="p-10 text-center">Loading...</div>;

const stadiumRouter = [
    // Stadium List: http://localhost:5173/admin/stadiums
    {
        path: "",   // Base path for stadiums, renders the list
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetail /></Suspense>
    },
    // Add Stadium: http://localhost:5173/admin/stadiums/add
    {
        path: "add", // Path for adding a new stadium
        element: <Suspense fallback={<LoadingFallback />}><AddStadiumPage /></Suspense> // Renamed component for clarity
    },
    // Stadium Detail: http://localhost:5173/admin/stadiums/:stadiumId
    {
        path: ":stadiumId",    // Path for specific stadium details
        element: <Suspense fallback={<LoadingFallback />}><StadiumDetailPage /></Suspense> // Use StadiumDetailPage for clarity
    },
    // Section Management Base: http://localhost:5173/admin/stadiums/section/~
    // Interpreted as the base path for section management within a stadium context
    // Let's assume this path is for managing sections of a specific stadium if a stadiumId is implied.
    // However, the user requested `/admin/stadiums/section/~`. We will keep the path "section" for now.
    // If a stadium context is needed, it should likely be nested under :stadiumId.
    // For now, keeping it as requested: /admin/stadiums/section
    {
        path: "section",
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionAddPage /></Suspense> // Base page for section management
    },
    // Seat Management: http://localhost:5173/admin/stadiums/section/:sectionId/add
    // This route adds seats to a specific section.
    {
        path: "section/:sectionId/seats/add", // New path for adding seats to a specific section
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    },
    // Stadium-specific seat management (if still needed, e.g., /admin/stadiums/:stadiumId/seats)
    // Keeping this for now, assuming :id refers to stadiumId
    {
        path: ":stadiumId/seats", // Path for configuring seats within a stadium (using stadiumId)
        element: <Suspense fallback={<LoadingFallback />}><StadiumSeatConfigPage /></Suspense>
    },
     // Section Modification: http://localhost:5173/admin/stadiums/:id/modify
     // Assuming :id here refers to a section ID. If it's stadium ID, this needs adjustment.
     // Based on context, ":id/modify" might be for stadium modification or section modification.
     // Given "section" path exists, it's more likely for section modification.
     // Let's assume :id refers to sectionId for this path.
    {
        path: "section/:sectionId/modify", // Modified to use sectionId for clarity
        element: <Suspense fallback={<LoadingFallback />}><StadiumSectionModifyPage /></Suspense>
    }
];