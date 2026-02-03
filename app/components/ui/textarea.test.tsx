import { render, screen } from '@testing-library/react';
import { Textarea } from './textarea';
import '@testing-library/jest-dom';

describe('Textarea', () => {
  it('renders correctly with default attributes', () => {
    render(<Textarea />);
    const textareaElement = screen.getByRole('textbox');
    expect(textareaElement).toBeInTheDocument();
    expect(textareaElement.tagName).toBe('TEXTAREA');
  });

  it('renders with a placeholder attribute', () => {
    const placeholderText = 'Enter text here';
    render(<Textarea placeholder={placeholderText} />);
    const textareaElement = screen.getByPlaceholderText(placeholderText);
    expect(textareaElement).toBeInTheDocument();
  });

  it('renders with a className attribute', () => {
    const customClassName = 'custom-class';
    render(<Textarea className={customClassName} />);
    const textareaElement = screen.getByRole('textbox');
    expect(textareaElement).toHaveClass(customClassName);
  });
});