import { ElementType } from 'react';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import {SysSectionPaddingXY} from "/imports/ui/layoutComponents/sysLayoutComponents";

interface IHomeStyles {
	Container: ElementType<BoxProps>;
	Header: ElementType<BoxProps>;
	RowButtons: ElementType<BoxProps>;

	RecentContainer: ElementType<BoxProps>;
	RecentPaper: ElementType<BoxProps>;
	RecentButton: ElementType<BoxProps>;
}

const HomeStyles: IHomeStyles = {
	Container: styled(SysSectionPaddingXY)(() => ({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'flex-start',
		justifyContent: 'flex-start',
		gap: '2.5rem',
		width: '100%',
	})),
	Header: styled(Box)(({theme}) => ({
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'flex-start',
		justifyContent: 'flex-start',
		gap: '1rem',
		marginBottom: '1rem',
		borderLeft: `4px solid ${theme.palette.primary.main}`,
		paddingLeft: theme.spacing(2)
	})),
	RowButtons: styled(Box)(({ theme }) => ({
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'flex-start',
		gap: '0.5rem',
		flexWrap: 'wrap',
		rowGap: '0.8rem',
		[theme.breakpoints.down('lg')]: {
			justifyContent: 'space-around'
		},
		[theme.breakpoints.down('sm')]: {
			columnGap: '1rem'
		}
	})),

	RecentContainer: styled(Box) (() => ({
		width: '100%',
		display: 'flex',
		flexDirection: 'column',
		gap: '1rem'
	})),
	RecentPaper: styled(Box) (() => ({
		width: '100%',
	})),
	RecentButton: styled(Box) (() => ({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '2.5rem',
	})),
};

export default HomeStyles;
