import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { t } from '@/i18n';
import SplitButton from './SplitButton';

describe('SplitButton', () => {
    it('ejecuta la acción principal y las secundarias desde el menú', async () => {
        const user = userEvent.setup();
        const onMain = vi.fn();
        const onExport = vi.fn();
        render(
            <SplitButton
                onClick={onMain}
                items={[{ key: 'excel', icon: 'download', label: 'Exportar', onClick: onExport }]}
            >
                Copiar
            </SplitButton>,
        );

        await user.click(screen.getByRole('button', { name: 'Copiar' }));
        expect(onMain).toHaveBeenCalledOnce();

        await user.click(screen.getByRole('button', { name: t('common.moreActions') }));
        await user.click(screen.getByRole('menuitem', { name: /Exportar/ }));
        expect(onExport).toHaveBeenCalledOnce();
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('deja el motivo de una acción deshabilitada solo como tooltip y no la ejecuta', async () => {
        const user = userEvent.setup();
        const onPartial = vi.fn();
        render(
            <SplitButton
                onClick={vi.fn()}
                items={[
                    {
                        key: 'partial',
                        icon: 'price_change',
                        label: 'Pago parcial',
                        hint: 'Marcá al menos un gasto',
                        disabled: true,
                        onClick: onPartial,
                    },
                ]}
            >
                Marcar
            </SplitButton>,
        );

        await user.click(screen.getByRole('button', { name: t('common.moreActions') }));
        const item = screen.getByRole('menuitem', { name: /Pago parcial/ });
        expect(item).toBeDisabled();
        expect(screen.queryByText('Marcá al menos un gasto')).toBeNull();
        expect(item.parentElement).toHaveAttribute('title', 'Marcá al menos un gasto');
        await user.click(item);
        expect(onPartial).not.toHaveBeenCalled();
    });

    it('sin acciones secundarias no muestra la flecha', () => {
        render(<SplitButton onClick={vi.fn()}>Marcar</SplitButton>);
        expect(screen.queryByRole('button', { name: t('common.moreActions') })).toBeNull();
    });
});
