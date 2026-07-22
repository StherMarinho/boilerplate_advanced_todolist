import { ElementType } from 'react';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import Typography, { TypographyProps } from '@mui/material/Typography';
import { sysSizing } from '../../../../ui/materialui/styles';
import { SysSectionPaddingXY } from '../../../../ui/layoutComponents/sysLayoutComponents';

interface IToDosListStyles {
    Container: ElementType<BoxProps>;
    LoadingContainer: ElementType<BoxProps>;
    SearchContainer: ElementType<BoxProps>;
    GroupSection: ElementType<BoxProps>;
    GroupHeader: ElementType<BoxProps>;
    GroupCounter: ElementType<TypographyProps>;
    ItemWrapper: ElementType<BoxProps>;
    ItemContent: ElementType<BoxProps>;
    ItemTextBlock: ElementType<BoxProps>;
    DesktopActions: ElementType<BoxProps>;
    TaskTitle: ElementType<TypographyProps>;
    TaskTitleDone: ElementType<TypographyProps>;
    TaskMeta: ElementType<TypographyProps>;
    PaginationContainer: ElementType<BoxProps>;
    EmptyState: ElementType<BoxProps>;
    // Drawer de detalhes
    DrawerContent: ElementType<BoxProps>;
    DrawerHeader: ElementType<BoxProps>;
    DrawerBody: ElementType<BoxProps>;
    DrawerSection: ElementType<BoxProps>;
    DrawerFooter: ElementType<BoxProps>;
}

const ToDosListStyles: IToDosListStyles = {
    Container: styled(SysSectionPaddingXY)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        minHeight: '100vh',
        gap: sysSizing.spacingFixedMd,
        paddingBottom: sysSizing.contentFabDistance,
        [theme.breakpoints.down('sm')]: {
            gap: sysSizing.spacingFixedSm,
            paddingLeft: theme.spacing(1.5),
            paddingRight: theme.spacing(1.5)
        }
    })),

    LoadingContainer: styled(Box)(({ theme }) => ({
        width: '100%',
        display: 'flex',
        flexGrow: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: theme.spacing(2),
        minHeight: '200px'
    })),

    SearchContainer: styled(Box)(({ theme }) => ({
        width: '100%',
        maxWidth: '500px',
        [theme.breakpoints.down('sm')]: { maxWidth: '100%' }
    })),

    GroupSection: styled(Box)(({ theme }) => ({
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: sysSizing.radiusMd,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
        marginTop: theme.spacing(2),
        backgroundColor: theme.palette.background.paper
    })),

    GroupHeader: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing(1),
        padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
        cursor: 'pointer',
        backgroundColor: theme.palette.sysBackground?.bg1,
        borderBottom: `1px solid ${theme.palette.divider}`,
        userSelect: 'none',
        '&:hover': { backgroundColor: theme.palette.sysAction?.primaryBgHover }
    })),

    GroupCounter: styled(Typography)(({ theme }) => ({
        fontSize: '0.8rem',
        fontWeight: 600,
        color: theme.palette.sysText?.auxiliary,
        backgroundColor: theme.palette.sysBackground?.bg2,
        borderRadius: '12px',
        padding: '1px 8px',
        marginLeft: 'auto'
    })),

    ItemWrapper: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        borderBottom: `1px solid ${theme.palette.divider}`,
        transition: 'background-color 120ms ease',
        '&:last-child': { borderBottom: 'none' },
        '&:hover': { backgroundColor: theme.palette.sysBackground?.bg1 }
    })),

    ItemContent: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing(1.5),
        flexGrow: 1,
        padding: `${theme.spacing(1.25)} ${theme.spacing(1.5)}`,
        cursor: 'pointer',
        minWidth: 0
    })),

    ItemTextBlock: styled(Box)(() => ({
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        minWidth: 0
    })),

    // Ações visíveis no desktop (edit + delete + checkbox)
    // Ocultas em mobile (menu 3 pontos)
    DesktopActions: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 0,
        gap: theme.spacing(0.25),
        paddingRight: theme.spacing(0.5),
        [theme.breakpoints.down('sm')]: { display: 'none' }
    })),

    TaskTitle: styled(Typography)(({ theme }) => ({
        fontWeight: 500,
        fontSize: '0.9375rem',
        color: theme.palette.text.primary,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    })),

    TaskTitleDone: styled(Typography)(({ theme }) => ({
        fontWeight: 500,
        fontSize: '0.9375rem',
        color: theme.palette.text.disabled,
        textDecoration: 'line-through',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    })),

    TaskMeta: styled(Typography)(({ theme }) => ({
        fontSize: '0.75rem',
        color: theme.palette.sysText?.auxiliary,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    })),

    PaginationContainer: styled(Box)(({ theme }) => ({
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: theme.spacing(2),
        paddingBottom: theme.spacing(2)
    })),

    EmptyState: styled(Box)(({ theme }) => ({
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing(6),
        gap: theme.spacing(1)
    })),

    // Conteúdo interno do Drawer de detalhes
    DrawerContent: styled(Box)(({ theme }) => ({
        width: '420px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        [theme.breakpoints.down('sm')]: { width: '100vw' }
    })),

    // Header do Drawer: título + botões fechar/editar
    DrawerHeader: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        padding: `${theme.spacing(2)} ${theme.spacing(2.5)}`,
        borderBottom: `1px solid ${theme.palette.divider}`,
        gap: theme.spacing(1)
    })),

    // Corpo scrollável do Drawer
    DrawerBody: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        overflowY: 'auto',
        padding: `${theme.spacing(2.5)} ${theme.spacing(2.5)}`,
        gap: theme.spacing(2.5)
    })),

    // Cada seção de campo dentro do Drawer (Descrição, Status, etc.)
    DrawerSection: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(0.5)
    })),

    // Footer do Drawer com ação principal
    DrawerFooter: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: `${theme.spacing(1.5)} ${theme.spacing(2.5)}`,
        borderTop: `1px solid ${theme.palette.divider}`,
        gap: theme.spacing(1)
    }))
};

export default ToDosListStyles; 