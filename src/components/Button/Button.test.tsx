import { createRef, type FormEvent, type MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../test/axe';
import { Button, type ButtonVariant } from './Button';

const Icon = () => <svg aria-hidden="true" />;

describe('Button', () => {
  describe('acceptance criteria', () => {
    it('ref.current is the HTMLButtonElement', () => {
      const ref = createRef<HTMLButtonElement>();
      render(<Button ref={ref}>Save</Button>);

      expect(ref.current).toBeInstanceOf(HTMLButtonElement);
      expect(ref.current).toBe(screen.getByRole('button', { name: 'Save' }));
    });

    it('without type, it renders type="button"', () => {
      render(<Button>Save</Button>);

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
    });

    it('without type, clicking it inside a form does not submit the form', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button>Save</Button>
        </form>,
      );

      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('with type="submit", it submits the form', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit">Send</Button>
        </form>,
      );

      await user.click(screen.getByRole('button', { name: 'Send' }));

      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('className="x" produces class="jfi-btn x"', () => {
      render(<Button className="x">Save</Button>);

      expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('class', 'jfi-btn x');
    });

    it('with loading, a click does not call onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button loading onClick={onClick}>
          Pay
        </Button>,
      );

      await user.click(screen.getByRole('button', { name: 'Pay' }));

      expect(onClick).not.toHaveBeenCalled();
    });

    it('with loading, the button stays in the tab order', async () => {
      const user = userEvent.setup();
      render(<Button loading>Pay</Button>);

      await user.tab();

      expect(screen.getByRole('button', { name: 'Pay' })).toHaveFocus();
    });

    it('<Button onClick> accepts (e: React.MouseEvent<HTMLButtonElement>) => void without casts', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn((e: MouseEvent<HTMLButtonElement>) => {
        expect(e.currentTarget).toBeInstanceOf(HTMLButtonElement);
      });
      render(<Button onClick={onClick}>Save</Button>);

      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('a button with no text and no aria-label does not compile', () => {
      // Type-level test: `npm run typecheck` fails if any of these lines compiles.
      // The array only exists so the elements are used; nothing is rendered.
      const invalid = [
        // @ts-expect-error icon-only button without an accessible name
        <Button leftIcon={<Icon />} />,
        // @ts-expect-error no text, no icon, no name
        <Button />,
        // @ts-expect-error icon-only button with both icons
        <Button leftIcon={<Icon />} rightIcon={<Icon />} aria-label="Next" />,
        // @ts-expect-error aria-label and aria-labelledby together (aria-labelledby would win)
        <Button leftIcon={<Icon />} aria-label="Delete" aria-labelledby="invoice-title" />,
        // @ts-expect-error children must be text: icons go through leftIcon/rightIcon
        <Button>{<Icon />}</Button>,
      ];

      expect(invalid).toHaveLength(5);
    });

    it.each<ButtonVariant>(['primary', 'secondary', 'ghost', 'danger'])(
      'axe reports no violations for the %s variant',
      async (variant) => {
        const { container } = render(
          <>
            <Button variant={variant}>Save</Button>
            <Button variant={variant} leftIcon={<Icon />} aria-label="Delete" />
            <Button variant={variant} loading>
              Pay
            </Button>
          </>,
        );

        expect(await axeViolations(container)).toEqual([]);
      },
    );
  });

  describe('requirements', () => {
    it('defaults to data-variant="secondary" and data-size="md"', () => {
      render(<Button>Save</Button>);
      const button = screen.getByRole('button', { name: 'Save' });

      expect(button).toHaveAttribute('data-variant', 'secondary');
      expect(button).toHaveAttribute('data-size', 'md');
    });

    it('expresses variant and size as data attributes', () => {
      render(
        <Button variant="danger" size="lg">
          Delete
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Delete' });

      expect(button).toHaveAttribute('data-variant', 'danger');
      expect(button).toHaveAttribute('data-size', 'lg');
    });

    it('passes native props through to the <button>', () => {
      render(
        <Button aria-describedby="hint" data-testid="save" form="checkout" name="intent" value="save">
          Save
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Save' });

      expect(button).toHaveAttribute('aria-describedby', 'hint');
      expect(button).toHaveAttribute('data-testid', 'save');
      expect(button).toHaveAttribute('form', 'checkout');
      expect(button).toHaveAttribute('name', 'intent');
      expect(button).toHaveAttribute('value', 'save');
    });

    it('an icon-only button is named by its aria-label', () => {
      render(<Button leftIcon={<Icon />} aria-label="Delete" />);

      expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });

    it('an icon-only button can be named by aria-labelledby', () => {
      render(
        <>
          <h3 id="invoice-title">Invoice #123</h3>
          <Button rightIcon={<Icon />} aria-labelledby="invoice-title" />
        </>,
      );

      expect(screen.getByRole('button', { name: 'Invoice #123' })).toBeInTheDocument();
    });

    it('renders both icons around the text', () => {
      render(
        <Button leftIcon={<svg data-testid="left" />} rightIcon={<svg data-testid="right" />}>
          Next
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Next' });

      expect(button).toContainElement(screen.getByTestId('left'));
      expect(button).toContainElement(screen.getByTestId('right'));
    });
  });

  describe('loading', () => {
    it('is announced as busy and disabled, and marked with data-loading', () => {
      render(<Button loading>Pay</Button>);
      const button = screen.getByRole('button', { name: 'Pay' });

      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAttribute('data-loading');
    });

    it('shows the spinner', () => {
      const { container } = render(<Button loading>Pay</Button>);

      // The spinner is decorative (no role, no name), so there is no accessible query for it.
      expect(container.querySelector('.jfi-spinner')).toBeInTheDocument();
    });

    const Left = () => <svg data-testid="left-icon" aria-hidden="true" />;
    const Right = () => <svg data-testid="right-icon" aria-hidden="true" />;

    it.each([
      { icons: 'no icons', left: undefined, right: undefined, side: 'start', replaced: null },
      { icons: 'a left icon', left: <Left />, right: undefined, side: 'start', replaced: 'left-icon' },
      { icons: 'a right icon', left: undefined, right: <Right />, side: 'end', replaced: 'right-icon' },
      { icons: 'both icons', left: <Left />, right: <Right />, side: 'start', replaced: 'left-icon' },
    ])('with $icons, shows exactly one spinner at the $side', ({ left, right, side, replaced }) => {
      render(
        <Button loading leftIcon={left} rightIcon={right}>
          Pay
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Pay' });
      const spinners = button.querySelectorAll('.jfi-spinner');

      expect(spinners).toHaveLength(1);
      const edge = side === 'start' ? button.firstElementChild : button.lastElementChild;
      expect(edge).toBe(spinners[0]);
      if (replaced) expect(screen.queryByTestId(replaced)).not.toBeInTheDocument();
    });

    it('shows the icons again when loading ends', () => {
      const { rerender } = render(
        <Button loading leftIcon={<Left />}>
          Pay
        </Button>,
      );
      rerender(<Button leftIcon={<Left />}>Pay</Button>);

      expect(screen.getByTestId('left-icon')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Pay' }).querySelector('.jfi-spinner')).toBeNull();
    });

    it('does not call onClick when activated with the keyboard', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button loading onClick={onClick}>
          Pay
        </Button>,
      );

      await user.tab();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');

      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not submit the form when type="submit"', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());
      render(
        <form onSubmit={onSubmit}>
          <Button type="submit" loading>
            Pay
          </Button>
        </form>,
      );

      await user.click(screen.getByRole('button', { name: 'Pay' }));

      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('leaves no loading attributes in the DOM when not loading', () => {
      render(<Button>Pay</Button>);
      const button = screen.getByRole('button', { name: 'Pay' });

      expect(button).not.toHaveAttribute('aria-busy');
      expect(button).not.toHaveAttribute('aria-disabled');
      expect(button).not.toHaveAttribute('data-loading');
    });
  });

  describe('disabled', () => {
    it('does not call onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button disabled onClick={onClick}>
          Save
        </Button>,
      );

      await user.click(screen.getByRole('button', { name: 'Save' }));

      expect(onClick).not.toHaveBeenCalled();
    });
  });
});
