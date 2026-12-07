'use client';

import * as React from 'react';
import MuiAlert from '@mui/material/Alert';
import MuiBadge from '@mui/material/Chip';
import MuiBox, { type BoxProps } from '@mui/material/Box';
import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import MuiCard from '@mui/material/Card';
import MuiCardContent from '@mui/material/CardContent';
import MuiCardHeader from '@mui/material/CardHeader';
import MuiCardActions from '@mui/material/CardActions';
import MuiCircularProgress from '@mui/material/CircularProgress';
import MuiContainer from '@mui/material/Container';
import MuiIconButton, {
  type IconButtonProps as MuiIconButtonProps,
} from '@mui/material/IconButton';
import MuiInputBase, { type InputBaseProps } from '@mui/material/InputBase';
import MuiLinearProgress from '@mui/material/LinearProgress';
import MuiStack from '@mui/material/Stack';
import MuiTextField from '@mui/material/TextField';
import MuiTypography from '@mui/material/Typography';
import Link from 'next/link';

type ChakraCompatProps = Record<string, any> & React.HTMLAttributes<HTMLElement>;

function toSx(props: ChakraCompatProps) {
  const sx: Record<string, any> = { ...(props.sx || {}) };
  const sizeMap: Record<string, number> = { '2': 2, '3': 3, '4': 4, '6': 6, '8': 8, '12': 12 };
  const spacingProps = ['p', 'px', 'py', 'pt', 'pb', 'pl', 'pr', 'm', 'mx', 'my', 'mt', 'mb', 'gap'];
  for (const prop of spacingProps) {
    if (props[prop] !== undefined) {
      const value = typeof props[prop] === 'number'
        ? props[prop] * 8
        : props[prop];
      sx[prop === 'gap' ? 'gap' : prop.startsWith('m') ? prop.replace(/^m/, 'margin') : prop.replace(/^p/, 'padding')] = value;
    }
  }
  for (const prop of ['w', 'h', 'minW', 'maxW', 'minH', 'maxH']) {
    if (props[prop] !== undefined) {
      const key = prop.replace('W', 'Width').replace('H', 'Height').replace(/^w$/, 'width').replace(/^h$/, 'height');
      sx[key] = props[prop];
    }
  }
  if (props.bg) sx.backgroundColor = props.bg.replace('appPrimary', 'primary').replace('appSecondary', 'secondary');
  if (props.bgColor) sx.backgroundColor = props.bgColor;
  if (props.width) sx.width = props.width;
  if (props.borderColor) sx.borderColor = props.borderColor;
  if (props.borderWidth) sx.borderWidth = props.borderWidth;
  if (props.borderBottom) sx.borderBottom = props.borderBottom;
  if (props.borderTop) sx.borderTop = props.borderTop;
  if (props.borderRadius) sx.borderRadius = props.borderRadius;
  if (props.textAlign) sx.textAlign = props.textAlign;
  if (props.position) sx.position = props.position;
  if (props.overflow) sx.overflow = props.overflow;
  if (props.cursor) sx.cursor = props.cursor;
  if (props.flex) sx.flex = props.flex;
  if (props.zIndex) sx.zIndex = props.zIndex;
  if (props.whiteSpace) sx.whiteSpace = props.whiteSpace;
  if (props.inset) sx.inset = props.inset;
  for (const prop of ['top', 'right', 'bottom', 'left']) {
    if (props[prop] !== undefined) sx[prop] = props[prop];
  }
  if (props.centerContent) {
    sx.display = 'flex';
    sx.alignItems = 'center';
  }
  return sx;
}

const chakraPropNames = new Set([
  'p', 'px', 'py', 'pt', 'pb', 'pl', 'pr', 'm', 'mx', 'my', 'mt', 'mb', 'gap',
  'w', 'h', 'minW', 'maxW', 'minH', 'maxH', 'bg', 'bgColor', 'borderColor',
  'borderWidth', 'borderRadius', 'textAlign', 'position', 'overflow', 'cursor',
  'borderBottom', 'borderTop',
  'flex', 'zIndex', 'whiteSpace', 'inset', 'top', 'right', 'bottom', 'left',
  'centerContent', 'colorPalette', 'variant', 'size', 'loading', 'color', 'asChild',
  'width',
  'align', 'alignItems', 'justifyContent', 'alignSelf', 'templateColumns',
]);

function stripChakraProps(props: ChakraCompatProps) {
  const rest = { ...props };
  for (const prop of chakraPropNames) delete rest[prop];
  return rest;
}

export const Box = React.forwardRef<HTMLElement, ChakraCompatProps>(function Box(
  { children, ...props },
  ref
) {
  return (
    <MuiBox ref={ref as React.Ref<HTMLDivElement>} sx={toSx(props)} {...stripChakraProps(props)}>
      {children}
    </MuiBox>
  );
});

export const VStack = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function VStack(
  { children, ...props },
  ref
) {
  return (
    <MuiStack ref={ref} direction="column" sx={toSx(props)} {...stripChakraProps(props)}>
      {children}
    </MuiStack>
  );
});

export const HStack = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function HStack(
  { children, ...props },
  ref
) {
  return (
    <MuiStack ref={ref} direction="row" sx={toSx(props)} {...stripChakraProps(props)}>
      {children}
    </MuiStack>
  );
});

export const Flex = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function Flex(
  { children, ...props },
  ref
) {
  return (
    <MuiBox ref={ref as React.Ref<HTMLDivElement>} sx={{ display: 'flex', ...toSx(props) }} {...stripChakraProps(props)}>
      {children}
    </MuiBox>
  );
});

export const Container = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function Container(
  { children, maxW, ...props },
  ref
) {
  return (
    <MuiContainer ref={ref} maxWidth="lg" sx={{ ...toSx(props), maxWidth: maxW || 'lg' }} {...stripChakraProps(props)}>
      {children}
    </MuiContainer>
  );
});

export const Heading = React.forwardRef<HTMLElement, ChakraCompatProps>(function Heading(
  { children, as, size, ...props },
  ref
) {
  const variant = size === 'xl' || size === 'lg' ? 'h4' : size === 'md' ? 'h5' : 'h6';
  return (
    <MuiTypography ref={ref} component={as || 'h2'} variant={variant as any} sx={toSx(props)} {...stripChakraProps(props)}>
      {children}
    </MuiTypography>
  );
});

export const Text = React.forwardRef<HTMLElement, ChakraCompatProps>(function Text(
  { children, as, ...props },
  ref
) {
  return (
    <MuiTypography ref={ref} component={as || 'p'} sx={toSx(props)} {...stripChakraProps(props)}>
      {children}
    </MuiTypography>
  );
});

export const Button = React.forwardRef<HTMLButtonElement, MuiButtonProps & ChakraCompatProps>(
  function Button({ children, asChild, colorPalette, loading, variant, size, ...props }, ref) {
    const muiVariant = variant === 'ghost' || variant === 'subtle' ? 'text'
      : variant === 'outline' ? 'outlined' : 'contained';
    const muiSize = size === 'sm' || size === 'xs' ? 'small'
      : size === 'lg' || size === 'xl' ? 'large' : 'medium';
    const muiColor = colorPalette === 'red' ? 'error'
      : colorPalette === 'green' ? 'success'
      : colorPalette === 'blue' ? 'info'
      : 'primary';
    const linkChild = asChild && React.isValidElement<{
      href?: string;
      children?: React.ReactNode;
    }>(children)
      ? children
      : null;
    return (
      <MuiButton
        ref={ref}
        component={linkChild ? Link : 'button'}
        href={linkChild?.props.href}
        variant={muiVariant}
        size={muiSize}
        color={muiColor as any}
        disabled={loading || props.disabled}
        startIcon={loading ? <MuiCircularProgress size={16} /> : props.startIcon}
        {...stripChakraProps(props)}
        sx={{ ...(props.sx || {}), ...toSx(props as ChakraCompatProps) }}
      >
        {linkChild ? linkChild.props.children : children}
      </MuiButton>
    );
  }
);

export const IconButton = React.forwardRef<HTMLButtonElement, MuiIconButtonProps & ChakraCompatProps>(
  function IconButton({ children, colorPalette, loading, size, ...props }, ref) {
    return (
      <MuiIconButton
        ref={ref}
        size={size === 'sm' || size === 'xs' ? 'small' : size === 'lg' ? 'large' : 'medium'}
        disabled={loading || props.disabled}
        color={colorPalette === 'red' ? 'error' : colorPalette === 'green' ? 'success' : 'primary'}
        {...props}
        sx={{ ...(props.sx || {}), ...toSx(props as ChakraCompatProps) }}
      >
        {loading ? <MuiCircularProgress size={16} /> : children}
      </MuiIconButton>
    );
  }
);

export interface CompatInputProps extends Omit<ChakraCompatProps, 'onChange' | 'value' | 'size'> {
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xs' | 'xl';
}

export const Input = React.forwardRef<HTMLInputElement, CompatInputProps>(
  function Input({ size, color, variant, ...props }, ref) {
    const inputProps = stripChakraProps(props) as InputBaseProps;
    return (
      <MuiInputBase
        ref={ref}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          px: 1.5,
          minHeight: size === 'sm' ? 36 : size === 'lg' ? 48 : 40,
          width: '100%',
          ...toSx(props as ChakraCompatProps),
        }}
        {...inputProps}
      />
    );
  }
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, ChakraCompatProps>(
  function Textarea(props, ref) {
    const textareaProps = stripChakraProps(props) as any;
    return (
      <MuiTextField
        multiline
        fullWidth
        inputRef={ref}
        sx={toSx(props)}
        {...textareaProps}
      />
    );
  }
);

export const Badge = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function Badge(
  { children, ...props },
  ref
) {
  const badgeProps = stripChakraProps(props) as any;
  return (
    <MuiBadge
      ref={ref}
      label={typeof children === 'string' ? children : undefined}
      size="small"
      sx={toSx(props)}
      {...badgeProps}
    >
      {typeof children === 'string' ? undefined : children}
    </MuiBadge>
  );
});

export const Spinner = ({ size = 'md', ...props }: ChakraCompatProps) => (
  <MuiCircularProgress
    size={size === 'sm' ? 18 : size === 'lg' ? 40 : size === 'xl' ? 56 : 24}
    sx={toSx(props)}
  />
);

export const Image = React.forwardRef<HTMLImageElement, ChakraCompatProps>(function Image(
  props,
  ref
) {
  return <MuiBox component="img" ref={ref} sx={toSx(props)} {...stripChakraProps(props)} />;
});

export const Portal = ({ children }: { children: React.ReactNode }) => <>{children}</>;

const CardRoot = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function CardRoot(
  { children, ...props },
  ref
) {
  return (
    <MuiCard ref={ref} sx={{ ...toSx(props), mb: props.mb }} {...stripChakraProps(props)}>
      {children}
    </MuiCard>
  );
});
const CardHeader = ({ children, ...props }: ChakraCompatProps) => (
  <MuiCardHeader title={children} sx={toSx(props)} />
);
const CardBody = ({ children, ...props }: ChakraCompatProps) => (
  <MuiCardContent sx={toSx(props)}>{children}</MuiCardContent>
);
const CardFooter = ({ children, ...props }: ChakraCompatProps) => (
  <MuiCardActions sx={toSx(props)}>{children}</MuiCardActions>
);

export const Card = { Root: CardRoot, Header: CardHeader, Body: CardBody, Footer: CardFooter };

const AlertRoot = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function AlertRoot(
  { children, status = 'info', ...props },
  ref
) {
  const alertProps = stripChakraProps(props) as any;
  return (
    <MuiAlert ref={ref} severity={status === 'error' ? 'error' : status === 'warning' ? 'warning' : status === 'success' ? 'success' : 'info'} sx={toSx(props)} {...alertProps}>
      {children}
    </MuiAlert>
  );
});
const AlertIndicator = () => null;
const AlertContent = ({ children }: ChakraCompatProps) => <MuiBox>{children}</MuiBox>;
const AlertTitle = ({ children }: ChakraCompatProps) => <strong>{children}</strong>;
const AlertDescription = ({ children }: ChakraCompatProps) => <>{children}</>;

export const Alert = {
  Root: AlertRoot,
  Indicator: AlertIndicator,
  Content: AlertContent,
  Title: AlertTitle,
  Description: AlertDescription,
};

export const Grid = React.forwardRef<HTMLDivElement, ChakraCompatProps>(function Grid(
  { children, templateColumns, gap, ...props },
  ref
) {
  return (
    <MuiBox
      ref={ref}
      sx={{
        display: 'grid',
        gridTemplateColumns: templateColumns,
        gap: typeof gap === 'number' ? gap * 8 : gap,
        ...toSx(props),
      }}
      {...stripChakraProps(props)}
    >
      {children}
    </MuiBox>
  );
});

const FieldRoot = ({ children, required, ...props }: ChakraCompatProps) => (
  <MuiBox sx={{ width: '100%', ...toSx(props) }} {...(required ? { 'aria-required': true } : {})}>
    {children}
  </MuiBox>
);
const FieldLabel = ({ children, ...props }: ChakraCompatProps) => (
  <MuiTypography component="label" sx={{ display: 'block', mb: 0.75, fontWeight: 600, ...toSx(props) }}>
    {children}
  </MuiTypography>
);
const FieldRequiredIndicator = () => <span aria-hidden="true"> *</span>;
const FieldHelperText = ({ children, ...props }: ChakraCompatProps) => (
  <MuiTypography component="p" variant="caption" sx={{ mt: 0.5, color: 'text.secondary', ...toSx(props) }}>
    {children}
  </MuiTypography>
);
export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  RequiredIndicator: FieldRequiredIndicator,
  HelperText: FieldHelperText,
};

const ProgressRoot = ({ children, value, ...props }: ChakraCompatProps) => (
  <MuiLinearProgress
    variant="determinate"
    value={typeof value === 'number' ? value : 0}
    sx={{ height: 8, borderRadius: '999px', ...toSx(props) }}
  />
);
const ProgressTrack = ({ children }: ChakraCompatProps) => <>{children}</>;
const ProgressRange = () => null;
export const Progress = {
  Root: ProgressRoot,
  Track: ProgressTrack,
  Range: ProgressRange,
};

export function createListCollection({ items }: { items: any[] }) {
  return {
    items,
    stringifyItem: (item: any) => item?.label || item?.value || '',
  };
}
