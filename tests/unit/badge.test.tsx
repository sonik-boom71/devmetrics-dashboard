import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '@/components/ui/badge';

describe('<Badge />', () => {
  it('применяет variant классы', () => {
    render(<Badge variant="success">ok</Badge>);
    const el = screen.getByText('ok');
    expect(el).toBeInTheDocument();
    expect(el.className).toMatch(/text-success/);
  });
});
