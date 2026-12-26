import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App integration', () => {
  it('disables Check button for empty and whitespace-only input', async () => {
    const user = userEvent.setup();
    render(<App />);

    const checkBtn = screen.getByRole('button', { name: /check identifiers/i });
    expect(checkBtn).toBeDisabled();

    const textarea = screen.getByLabelText(/CIN and LLPIN identifiers/i);
    await user.type(textarea, '   \n   ');
    expect(checkBtn).toBeDisabled();
  });

  it('loads examples only when clicked, validates mixed input, filters, and clears', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/CIN and LLPIN identifiers/i);
    expect(textarea).toHaveValue('');

    await user.click(screen.getByRole('button', { name: /load examples/i }));
    expect(textarea).toHaveValue('L17110MH1973PLC019786\nU72900KA2020PTC134567\nAAA-1234');

    await user.click(screen.getByRole('button', { name: /check identifiers/i }));

    expect(screen.getByTestId('summary-total')).toHaveTextContent('3');
    expect(screen.getByTestId('summary-valid')).toHaveTextContent('3');
    expect(screen.getByTestId('summary-invalid')).toHaveTextContent('0');

    // Filter to Invalid -> empty filter state
    await user.click(screen.getByRole('button', { name: /invalid\s*0/i }));
    expect(screen.getByText(/no invalid format identifiers/i)).toBeInTheDocument();

    // Return to All via button in empty filter state
    await user.click(screen.getByRole('button', { name: /show all 3 results/i }));
    expect(within(screen.getByTestId('results-list')).getAllByRole('article')).toHaveLength(3);

    // Clear resets everything
    await user.click(screen.getByRole('button', { name: /clear/i }));
    expect(textarea).toHaveValue('');
    expect(screen.getByText(/no identifiers checked yet/i)).toBeInTheDocument();
  });

  it('marks previous results as stale when input changes after checking', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/CIN and LLPIN identifiers/i);
    await user.type(textarea, 'AAA-1234');
    await user.click(screen.getByRole('button', { name: /check identifiers/i }));

    expect(screen.getByText(/current batch/i)).toBeInTheDocument();

    await user.type(textarea, '\nACR-0527');
    expect(screen.getByText(/^previous results$/i)).toBeInTheDocument();
    expect(screen.getByText(/input has changed since this check/i)).toBeInTheDocument();
  });

  it('renders HTML-like input strictly as plain text', async () => {
    const user = userEvent.setup();
    render(<App />);

    const payload = '<img src=x onerror=alert(1)>';
    const textarea = screen.getByLabelText(/CIN and LLPIN identifiers/i);
    await user.type(textarea, payload);
    await user.click(screen.getByRole('button', { name: /check identifiers/i }));

    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getByText(payload.toUpperCase())).toBeInTheDocument();
  });

  it('supports Ctrl+Enter keyboard shortcut to validate', async () => {
    const user = userEvent.setup();
    render(<App />);

    const textarea = screen.getByLabelText(/CIN and LLPIN identifiers/i);
    await user.type(textarea, 'ACR-0527');
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(screen.getByTestId('summary-total')).toHaveTextContent('1');
    expect(screen.getByTestId('summary-valid')).toHaveTextContent('1');
  });

  it('toggles the How validation works section accessibly', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getByRole('button', { name: /how validation works/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/CIN Structure \(21 characters\)/i)).toBeInTheDocument();
  });

  it('handles clipboard copy success, clipboard failure fallback, and expand/collapse all', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: /load examples/i }));
    await user.click(screen.getByRole('button', { name: /check identifiers/i }));

    // Batch of 3 auto-expands -> Collapse all works
    const collapseAllBtn = screen.getByRole('button', { name: /collapse all/i });
    await user.click(collapseAllBtn);
    expect(screen.getByRole('button', { name: /expand all/i })).toBeInTheDocument();

    // Copy success
    await user.click(screen.getByRole('button', { name: /copy results/i }));
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/copied all checked results to clipboard/i)).toBeInTheDocument();

    // Copy failure fallback
    writeTextMock.mockRejectedValueOnce(new Error('Permission denied'));
    await user.click(screen.getByRole('button', { name: /copied|copy results/i }));
    expect(await screen.findByText(/could not access clipboard/i)).toBeInTheDocument();
  });

  it('triggers CSV download and shows confirmation', async () => {
    const user = userEvent.setup();
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-url');
    const revokeObjectUrlSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectUrlSpy, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectUrlSpy, configurable: true });
    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App />);
    await user.click(screen.getByRole('button', { name: /load examples/i }));
    await user.click(screen.getByRole('button', { name: /check identifiers/i }));
    await user.click(screen.getByRole('button', { name: /download csv/i }));

    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/downloaded csv with all 3 checked results/i)).toBeInTheDocument();

    anchorClickSpy.mockRestore();
  });
});
