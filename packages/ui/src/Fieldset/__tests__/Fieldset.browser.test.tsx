import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { Fieldset } from '../Fieldset';
import { FieldsetLegend } from '../components';

afterEach(cleanup);

describe('Edge Cases', () => {
  it('adds the className of the legend to its own', () => {
    const plain = render(<Fieldset><FieldsetLegend data-testid='plain'>Shipping</FieldsetLegend></Fieldset>).getByTestId('plain');
    const styled = render(<Fieldset><FieldsetLegend data-testid='styled' className='mine'>Shipping</FieldsetLegend></Fieldset>).getByTestId('styled');

    expect([...styled.classList]).toEqual([...plain.classList, 'mine']);
  });
});
