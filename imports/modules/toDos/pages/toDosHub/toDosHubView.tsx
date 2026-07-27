import React, { useState } from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import ToDosListController from '../toDosList/toDosListController';
import ToDosTeamController from '../toDosTeam/toDosTeamController';

const ToDosHubView: React.FC = () => {
    const [activeTab, setActiveTab] = useState(0);

    return (
        <Box 
            sx={{ 
                width: '100%', 
                display: 'flex', 
                flexDirection: 'column' 
                }}
        >
            <Box 
                sx={{ 
                    borderBottom: 1, 
                    borderColor: 'divider', 
                    px: { xs: 1.5, sm: 3 } 
                    }}
            >
                <Tabs
                    value={activeTab}
                    onChange={(_e, val) => setActiveTab(val)}
                    aria-label="Navegação de tarefas"
                >
                    <Tab
                        label="Minhas Tarefas"
                        icon={<SysIcon name="person" sx={{ fontSize: 18 }} />}
                        iconPosition="start"
                        sx={{ textTransform: 'none', fontWeight: 500, minHeight: 48 }}
                    />
                    <Tab
                        label="Tarefas do Time"
                        icon={<SysIcon name="group" sx={{ fontSize: 18 }} />}
                        iconPosition="start"
                        sx={{ textTransform: 'none', fontWeight: 500, minHeight: 48 }}
                    />
                </Tabs>
            </Box>

            <Box role="tabpanel" hidden={activeTab !== 0}>
                {activeTab === 0 && <ToDosListController />}
            </Box>
            <Box role="tabpanel" hidden={activeTab !== 1}>
                {activeTab === 1 && <ToDosTeamController />}
            </Box>
        </Box>
    );
};

export default ToDosHubView;