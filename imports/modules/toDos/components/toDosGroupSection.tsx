import React, { useState } from "react";
import { Collapse, Typography } from '@mui/material';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import ToDosListStyles from '../pages/toDosList/toDosListStyles'; 

interface IGroupSectionProps {
    title: string;
    count: number;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

const ToDosGroupSection: React.FC<IGroupSectionProps> = ({
    title, count, children, defaultOpen = true
}) => {
    const  [open, setOpen] = useState(defaultOpen);
    const { GroupSection: GS, GroupHeader, GroupCounter } = ToDosListStyles;

    return (
        <GS>
            <GroupHeader onClick={() => setOpen(p => !p)}>
                <SysIcon
                    name={open ? 'expandLess' : 'expandMore'}
                    sx={{ fontSize: 20, color: 'sysText.auxiliary' }}
                />
                <Typography variant="subtitle2" color="text.secondary">{title}</Typography>
                <GroupCounter>{count}</GroupCounter>
            </GroupHeader>
            <Collapse in={open} timeout="auto" unmountOnExit>
                {children}
            </Collapse>
        </GS>
    );
};

export default ToDosGroupSection;