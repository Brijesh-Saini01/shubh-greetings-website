import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders Shubh Greetings brand heading", () => {
  render(<App />);
  const headings = screen.getAllByText(/Shubh Greetings/i);
  expect(headings.length).toBeGreaterThan(0);
});
