import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatTile } from '@/components/stat-tile';

describe('<StatTile />', () => {
  it('рендерит лейбл и значение', () => {
    render(<StatTile label="Открытые PR" value={42} hint="всего" />);
    expect(screen.getByText('Открытые PR')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('всего')).toBeInTheDocument();
  });

  it('показывает дельту со стрелкой по тренду', () => {
    render(<StatTile label="x" value="1" delta="+10%" trend="up" />);
    expect(screen.getByText(/\+10%/)).toBeInTheDocument();
    expect(screen.getByText(/↑/)).toBeInTheDocument();
  });
});
