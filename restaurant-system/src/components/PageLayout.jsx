import { Outlet } from "react-router-dom";

// Wraps every page except the home page (which has its own full-width
// sections) in a centred container with side padding.
function PageLayout() {
  return (
    <main className="page">
      <Outlet />
    </main>
  );
}

export default PageLayout;
