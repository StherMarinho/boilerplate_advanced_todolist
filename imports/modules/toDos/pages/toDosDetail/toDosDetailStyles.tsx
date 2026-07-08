import { ElementType } from 'react';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import { sysSizing } from '../../../../ui/materialui/styles';
import { SysSectionPaddingXY } from '../../../../ui/layoutComponents/sysLayoutComponents';


interface IToDosDetailStyles {
    Container: ElementType<BoxProps>;
    LoadingContainer: ElementType<BoxProps>;
    FormContainer: ElementType<BoxProps>;
    ActionsContainer: ElementType<BoxProps>;
}


const ToDosDetailStyles: IToDosDetailStyles = {
    Container: styled(SysSectionPaddingXY)(() => ({
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: '100%',
        height: '100vh',
        overflow: 'auto',
        gap: sysSizing.spacingFixedMd
    })),
    LoadingContainer: styled(Box)(({ theme }) => ({
        width: '100%',
        display: 'flex',
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        gap: theme.spacing(2)
    })),
    FormContainer: styled(Box)(({ theme }) => ({
        width: '100%',
        maxWidth: '616px',
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(2)
    })),
    ActionsContainer: styled(Box)(({ theme }) => ({
        display: 'flex',
        flexDirection: 'row',
        gap: theme.spacing(2),
        justifyContent: 'flex-end',
        width: '100%',
        maxWidth: '616px'
    }))
};

export default ToDosDetailStyles;