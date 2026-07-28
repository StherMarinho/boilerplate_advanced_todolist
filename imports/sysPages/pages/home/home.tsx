import React, { useContext } from 'react';
import { Typography, Button, List, ListItem, Chip, ListItemAvatar, ListItemText, Avatar, Box  , CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
//import HomeSectionNotificacoes from './sections/notificacoes';
//import HomeSectionDialogs from './sections/dialogs';
import HomeStyles from './homeStyle';
//import HomeSectionComponents from "/imports/sysPages/pages/home/sections/componentTests";
import { Meteor } from 'meteor/meteor';
import { toDosApi } from '/imports/modules/toDos/api/toDosApi';
import { ToDoStatusValues } from '/imports/modules/toDos/api/toDosSch';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import { MaterialSymbolsIconsNames } from '/imports/ui/components/sysIcon/materialSymbolsIcons';
import { userprofileApi } from '/imports/modules/userprofile/api/userProfileApi';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';
interface IStatusConfig {
	label: string;
	icon: MaterialSymbolsIconsNames;
	color: 'default' | 'warning' | 'success';
	iconColor: string;
}

const statusConfig: Record<string, IStatusConfig > = {
    [ToDoStatusValues.NAO_CONCLUIDA]: { label: 'Não Concluída', icon: 'description',      color: 'default', iconColor: 'text.primary'   },
    [ToDoStatusValues.EM_ANDAMENTO]:  { label: 'Em Andamento',  icon: 'historyToggleOff', color: 'warning', iconColor: 'warning.main'   },
    [ToDoStatusValues.CONCLUIDA]:     { label: 'Concluída',      icon: 'checkCircle',      color: 'success', iconColor: 'success.main'   },
};
// Renderiza um item de tarefa — reutilizado para o primeiro e os demais
const TaskListItem: React.FC<{ task: any; divider?: boolean }> = ({ task, divider = true }) => {
    const currentStatus = task.status ?? (task.completed ? ToDoStatusValues.CONCLUIDA : ToDoStatusValues.NAO_CONCLUIDA);
    const info = statusConfig[currentStatus] ?? statusConfig[ToDoStatusValues.NAO_CONCLUIDA];

    return (
        <ListItem
            divider={divider}
            secondaryAction={
                <Chip
                    label={info.label}
                    color={info.color}
                    size="small"
                    icon={<SysIcon name={info.icon} sx={{ fontSize: '14px !important' }} />}
                />
            }
            sx={{ pr: 14 }}
        >
            <ListItemAvatar>
                <Avatar sx={{ bgcolor: 'transparent', border: '1px solid', borderColor: 'divider' }}>
                    <SysIcon name={info.icon} sx={{ color: info.iconColor }} />
                </Avatar>
            </ListItemAvatar>
            <ListItemText
                primary={task.title}
                secondary={
                    <Typography component="span" variant="caption" color="text.disabled">
                        Criada por:{' '}
                        <Box component="span" sx={{ textDecoration: 'underline' }}>
                            {task.createdByName}
                        </Box>
                    </Typography>
                }
            />
        </ListItem>
    );
};

const Home: React.FC = () => {
    const { Container, Header, RecentContainer, RecentPaper, RecentButton } = HomeStyles;
    const navigate = useNavigate();
    //const user = useTracker(() => Meteor.user());
    //const userName = user?.username || (user as any)?.profile?.name || 'Usuário';
    const { user: authUser } = useContext<IAuthContext>(AuthContext);

    const { loading, recentTasks } = useTracker(() => {
        const subHandle = toDosApi.subscribe('recentToDos', {});
        const tasks = subHandle?.ready()
            ? toDosApi.find({}, { sort: { lastupdate: -1 }, limit: 5 }).fetch()
            : [];
        return { loading: !subHandle?.ready(), recentTasks: tasks };
    }, []);

    const { userName } = useTracker(() => {
    const subHandle = userprofileApi.subscribe('userProfileDetail', { _id: authUser?._id });
    const profile = subHandle?.ready()
        ? userprofileApi.findOne({ _id: authUser?._id })
        : null;
    return { userName: profile?.username || 'Usuário' };
    }, [authUser?._id]);

    // Separa primeira tarefa (fica na linha do título) das demais
    const [firstTask, ...remainingTasks] = recentTasks;

    return (
        <Container>
            <Header>
                <Typography variant="h3">Olá, {userName}</Typography>
                <Typography variant="body1" textAlign="justify">
                    Seus projetos muito mais organizados. Veja as tarefas adicionadas por seu
                    time, por você e para você
                </Typography>
            </Header>

            <RecentContainer>
                <RecentPaper>
                    <List
                        disablePadding
                        sx={{
                            width: '100%',
                            
                        }}
                    >
                        {loading ? (
                            <ListItem sx={{ justifyContent: 'center', py: 3 }}>
                                <CircularProgress size={24} />
                            </ListItem>
                        ) : recentTasks.length === 0 ? (
                            <ListItem>
                                <Typography variant="body2" color="text.disabled">
                                    Nenhuma tarefa encontrada. Clique em Adicionar para começar!
                                </Typography>
                            </ListItem>
                        ) : (
                            <>
                                {/* Primeira tarefa: na mesma linha que o título "Adicionadas Recentemente"
                                    Layout responsivo: empilha verticalmente em mobile */}
                                <ListItem
                                    divider={remainingTasks.length > 0}
                                    secondaryAction={
                                        <Chip
                                            label={statusConfig[firstTask.status ?? (firstTask.completed ? 'Concluída' : 'Não Concluída')]?.label ?? 'Não Concluída'}
                                            color={statusConfig[firstTask.status ?? (firstTask.completed ? 'Concluída' : 'Não Concluída')]?.color ?? 'default'}
                                            size="small"
                                        />
                                    }
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr auto' },
                                        alignItems: 'center',
                                        gap: { xs: 1, sm: 2 },
                                        pr: { xs: 2, sm: 14 },
                                        py: { xs: 2, sm: 1.5 }
                                    }}
                                >
                                    {/* Coluna esquerda: título da seção */}
                                    <Typography
                                        variant="h6"
                                        fontWeight={600}
                                        sx={{
                                            whiteSpace: 'nowrap',
                                            minWidth: { sm: '200px' },
                                            // Em mobile, fica acima do conteúdo
                                            gridColumn: { xs: '1', sm: 'auto' }
                                        }}
                                    >
                                        Adicionadas Recentemente:
                                    </Typography>

                                    {/* Coluna do meio: avatar + texto da primeira tarefa */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
                                        <Avatar sx={{ bgcolor: 'transparent', border: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
                                            <SysIcon
                                                name={statusConfig[firstTask.status ?? (firstTask.completed ? 'Concluída' : 'Não Concluída')]?.icon ?? 'description'}
                                                sx={{ color: statusConfig[firstTask.status ?? (firstTask.completed ? 'Concluída' : 'Não Concluída')]?.iconColor ?? 'text.disabled' }}
                                            />
                                        </Avatar>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                fontWeight={500}
                                                sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                            >
                                                {firstTask.title}
                                            </Typography>
                                            <Typography variant="caption" color="text.disabled">
                                                Criada por:{' '}
                                                <Box component="span" sx={{ textDecoration: 'underline' }}>
                                                    {firstTask.createdByName}
                                                </Box>
                                            </Typography>
                                        </Box>
                                    </Box>
                                </ListItem>

                                {/* Demais tarefas: lista normal */}
                                {remainingTasks.map((task, index) => (
                                    <TaskListItem
                                        key={task._id}
                                        task={task}
                                        divider={index < remainingTasks.length - 1}
                                    />
                                ))}
                            </>
                        )}
                    </List>
                </RecentPaper>

                <RecentButton>
                    <Button
                        variant="contained"
                        onClick={() => navigate('/toDos')}
                        endIcon={<SysIcon name="arrowForward" />}
                    >
                        Minhas Tarefas
                    </Button>
                </RecentButton>
            </RecentContainer>
        </Container>
    );
};

export default Home;