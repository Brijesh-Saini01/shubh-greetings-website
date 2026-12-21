import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";

jest.mock(
  "react-router-dom",
  () => ({
    Link: ({ to, children, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  }),
  { virtual: true }
);

jest.mock("@emailjs/browser", () => ({
  __esModule: true,
  default: {
    send: jest.fn(),
  },
}));

import emailjs from "@emailjs/browser";
import { PreferencesProvider } from "../../context/PreferencesContext";
import { PREFERENCES_STORAGE_KEY } from "../../data/preferencesConfig";
import ContactSection, { CONTACT_EMAIL, EMAILJS_CONFIG } from "./ContactSection";

function renderContactSection() {
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({
      language: "en",
      country: "IN",
      hasCompletedOnboarding: true,
    })
  );

  return render(
    <PreferencesProvider>
      <ContactSection id="contact-test" />
    </PreferencesProvider>
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: "  Aarav Sharma  " },
  });
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: "  aarav@example.com  " },
  });
  fireEvent.change(screen.getByLabelText(/subject/i), {
    target: { value: "  Festival Suggestion  " },
  });
  fireEvent.change(screen.getByLabelText(/message/i), {
    target: { value: "  Please add a greeting card for Makar Sankranti!  " },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  window.localStorage.clear();
});

test("displays greetingshubh@gmail.com mailto link, copy button, and no phone numbers", () => {
  const { container } = renderContactSection();

  const mailtoLink = screen.getByRole("link", { name: CONTACT_EMAIL });
  expect(mailtoLink).toHaveAttribute("href", `mailto:${CONTACT_EMAIL}`);
  expect(screen.getByRole("button", { name: /copy greetingshubh@gmail\.com/i })).toBeInTheDocument();
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
  expect(container.textContent).not.toMatch(/9782478189|\+91[\s-]?\d{5}/);
});

test("copies greetingshubh@gmail.com to clipboard when Copy Email is clicked", async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(window, "isSecureContext", {
    configurable: true,
    value: true,
  });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });

  renderContactSection();

  fireEvent.click(screen.getByRole("button", { name: /copy greetingshubh@gmail\.com/i }));

  await waitFor(() => {
    expect(writeText).toHaveBeenCalledWith(CONTACT_EMAIL);
  });
  expect(await screen.findByText(/copied!/i)).toBeInTheDocument();
});

test("validates required fields, email format, and minimum message length before submitting", () => {
  renderContactSection();

  fireEvent.click(screen.getByRole("button", { name: /send message/i }));

  expect(screen.getByText(/please enter your full name/i)).toBeInTheDocument();
  expect(screen.getByText(/please enter your email address/i)).toBeInTheDocument();
  expect(screen.getByText(/please enter a subject/i)).toBeInTheDocument();
  expect(screen.getByText(/please enter your message/i)).toBeInTheDocument();
  expect(emailjs.send).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: "invalid-email" },
  });
  fireEvent.change(screen.getByLabelText(/message/i), {
    target: { value: "Short" },
  });

  fireEvent.click(screen.getByRole("button", { name: /send message/i }));

  expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
  expect(screen.getByText(/at least 10 characters/i)).toBeInTheDocument();
  expect(emailjs.send).not.toHaveBeenCalled();
});

test("sends complete payload to EmailJS, prevents duplicate submit, shows loading and clears on 200 confirmation", async () => {
  let resolveSend;
  emailjs.send.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveSend = resolve;
      })
  );

  renderContactSection();
  fillValidForm();

  const submitBtn = screen.getByRole("button", { name: /send message/i });
  fireEvent.click(submitBtn);
  fireEvent.click(submitBtn);

  expect(emailjs.send).toHaveBeenCalledTimes(1);
  expect(emailjs.send).toHaveBeenCalledWith(
    "service_l2guqeh",
    "template_vj26xd4",
    expect.objectContaining({
      to_email: "greetingshubh@gmail.com",
      from_name: "Aarav Sharma",
      form_name: "Aarav Sharma",
      name: "Aarav Sharma",
      from_email: "aarav@example.com",
      reply_to: "aarav@example.com",
      subject: "Festival Suggestion",
      title: "Festival Suggestion",
      message: "Please add a greeting card for Makar Sankranti!",
      email_body: expect.stringContaining("Aarav Sharma"),
    }),
    { publicKey: "a3eKMYL1t-hj3jceN" }
  );

  expect(screen.getByRole("button", { name: /sending message/i })).toBeDisabled();

  await act(async () => {
    resolveSend({ status: 200, text: "OK" });
  });

  await waitFor(() => {
    expect(screen.getByText(/sent successfully/i)).toBeInTheDocument();
  });
  expect(screen.getByLabelText(/full name/i)).toHaveValue("");
  expect(screen.getByLabelText(/email address/i)).toHaveValue("");
  expect(screen.getByLabelText(/subject/i)).toHaveValue("");
  expect(screen.getByLabelText(/message/i)).toHaveValue("");
});

test("shows useful error and preserves entered values when EmailJS fails or returns non-200", async () => {
  emailjs.send.mockRejectedValueOnce({ status: 400, text: "Template not found" });

  renderContactSection();
  fillValidForm();

  fireEvent.click(screen.getByRole("button", { name: /send message/i }));

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent(/template not found/i);
  });
  expect(screen.getByRole("alert")).toHaveTextContent(CONTACT_EMAIL);
  expect(screen.getByLabelText(/full name/i)).toHaveValue("  Aarav Sharma  ");
  expect(screen.getByLabelText(/email address/i)).toHaveValue("aarav@example.com");
  expect(screen.getByLabelText(/subject/i)).toHaveValue("  Festival Suggestion  ");
  expect(screen.getByLabelText(/message/i)).toHaveValue(
    "  Please add a greeting card for Makar Sankranti!  "
  );

  emailjs.send.mockResolvedValueOnce({ status: 500, text: "Upstream error" });
  fireEvent.click(screen.getByRole("button", { name: /send message/i }));

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent(/upstream error/i);
  });
  expect(screen.queryByText(/sent successfully/i)).not.toBeInTheDocument();
});

test("handles Gmail authorization error honestly without retrying or claiming message is saved", async () => {
  const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  emailjs.send.mockRejectedValueOnce({
    status: 412,
    text: "Gmail_API: Invalid grant. Please reconnect your Gmail account",
  });

  renderContactSection();
  fillValidForm();

  fireEvent.click(screen.getByRole("button", { name: /send message/i }));

  await waitFor(() => {
    expect(screen.getByRole("alert")).toHaveTextContent(
      /mail authorization error\. your message was not sent or saved/i
    );
  });
  expect(screen.getByRole("alert")).not.toHaveTextContent(/preserved/i);
  expect(emailjs.send).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("alert")).toHaveTextContent(CONTACT_EMAIL);
  expect(screen.getByLabelText(/full name/i)).toHaveValue("  Aarav Sharma  ");
  expect(screen.getByLabelText(/email address/i)).toHaveValue("aarav@example.com");
  expect(screen.getByLabelText(/subject/i)).toHaveValue("  Festival Suggestion  ");
  expect(screen.getByLabelText(/message/i)).toHaveValue(
    "  Please add a greeting card for Makar Sankranti!  "
  );
  expect(consoleSpy).toHaveBeenCalledWith(
    expect.stringContaining(EMAILJS_CONFIG.serviceId)
  );
  consoleSpy.mockRestore();
});
