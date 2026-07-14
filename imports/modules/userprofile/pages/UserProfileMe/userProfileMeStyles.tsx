import { ElementType } from 'react';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import { SysSectionPaddingXY } from '/imports/ui/layoutComponents/sysLayoutComponents';

interface IUserProfileMeStyles {
    Container: ElementType<BoxProps>;
    FormCard: ElementType<BoxProps>;
    TitleContainer: ElementType<BoxProps>;
    AvatarPickerSection: ElementType<BoxProps>;
    AvatarGrid: ElementType<BoxProps>;
    AvatarOptionWrapper: ElementType<BoxProps>;
    FieldsForm: ElementType<BoxProps>;
    Actions: ElementType<BoxProps>;
}

const UserProfileMeStyles: IUserProfileMeStyles = {
    Container: styled(SysSectionPaddingXY)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        minHeight: '100vh',
        gap: theme.spacing(3),
    })),

    FormCard: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(3),
        width: '100%',
        maxWidth: '520px',
        padding: theme.spacing(4),
        borderRadius: '12px',
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        [theme.breakpoints.down('sm')]: {
            padding: theme.spacing(2),
            maxWidth: '100%',
        },
    })),

    TitleContainer: styled(Box)(() => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    })),

    // Seção completa do picker (preview + grid + link)
    AvatarPickerSection: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: theme.spacing(1.5),
    })),

    // Grid 5×2 com os 10 avatares + opção "letra"
    AvatarGrid: styled(Box)(({ theme }) => ({
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)', // letra + 5 por linha, 2 linhas
        gap: theme.spacing(1),
        justifyItems: 'center',
        [theme.breakpoints.down('sm')]: {
            gridTemplateColumns: 'repeat(4, 1fr)',
        },
    })),

    // Anel de seleção ao redor de cada avatar
    AvatarOptionWrapper: styled(Box)(({ theme }) => ({
        cursor: 'pointer',
        borderRadius: '50%',
        padding: '3px',
        border: `2px solid transparent`,
        transition: 'border-color 0.15s, transform 0.1s',
        '&[data-selected="true"]': {
            borderColor: theme.palette.primary.main,
        },
        '&:hover': {
            borderColor: theme.palette.primary.light,
            transform: 'scale(1.08)',
        },
    })),

    FieldsForm: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(2),
        width: '100%',
    })),

    Actions: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: theme.spacing(1.5),
        paddingTop: theme.spacing(1),
        [theme.breakpoints.down('sm')]: {
            flexDirection: 'column-reverse',
        },
    })),
};

export default UserProfileMeStyles;