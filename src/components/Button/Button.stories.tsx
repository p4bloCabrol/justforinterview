import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrashIcon, PlusIcon } from '../../storybook/icons';
import { fn } from 'storybook/test';
import { Button, BUTTON_VARIANT, BUTTON_SIZE } from './Button';

const meta = {
    title: 'Components/Button',
    component: Button,
    tags: ['autodocs'],
    args: { children: 'New', onClick: fn()},
} satisfies Meta<typeof Button>

export default meta;

type Story =  StoryObj<typeof meta>;

export const Default: Story = {};
export const Primary: Story = { args: { variant: 'primary'}}
export const Small: Story = { args: { size: 'sm'}}
export const AllVariants: Story = {
    render: (args) => (
        <div style={{display: 'flex', gap: 8}}>
            { BUTTON_VARIANT.map((variant) => (
                <Button {...args} key={variant} variant={variant}>{variant}</Button>           
                ))}
        </div>
    )
}

export const AllSizes: Story = {
    render: (args) => (
        <div style={{display: 'flex', gap: 8}}>
            {BUTTON_SIZE.map((size) => (
                <Button {...args} key={size} size={size}>{size}</Button>
            ))}
        </div>
    )
}

export const LeftIcon: Story = {
    args: { leftIcon: <TrashIcon/>, children: 'Delete'}
}

export const RightIcon: Story = {
    args: { rightIcon: <TrashIcon/> , children: 'Delete'}
}

export const IconOnly: Story = {
    args: { rightIcon: <TrashIcon/>, 'aria-label': 'Delete', children: undefined}
}

export const Loading: Story = {
    args: { rightIcon: <PlusIcon/> , children: 'Add', loading: true }
}

export const Disabled: Story = {
    args: { rightIcon: <PlusIcon/> , children: 'Add', disabled: true }
}