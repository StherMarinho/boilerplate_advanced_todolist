import React, { useContext, useState } from 'react';
import {
    Box,
    Checkbox,
    CircularProgress,
    Collapse,
    IconButton,
    Menu,
    MenuItem,
    Pagination,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ToDosTeamControllerContext } from './toDosTeamController';
import DeleteDialog from '../../../../ui/appComponents/showDialog/custom/deleteDialog/deleteDialog';
import SysTextField from '../../../../ui/components/sysFormFields/sysTextField/sysTextField';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import { MaterialSymbolsIconsNames } from '../../../../ui/components/sysIcon/materialSymbolsIcons';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import ToDosListStyles from '../toDosList/toDosListStyles';
import { IToDos, ToDoStatus, ToDoStatusValues } from '../../api/toDosSch';
//import ToDosDetailDrawer from '../../components/ToDosDetailDrawer';
import ToDosDetailDrawer from '../toDosDetail/toDosDetailDrawer'
interface IStatusIconConfig {
    name: MaterialSymbolsIconsNames;
    color: string;
}

const statusIconConfig: Record<string,IStatusIconConfig> = {
    [ToDoStatusValues.NAO_CONCLUIDA]: { name: 'description', color: 'text.disabled' },
    [ToDoStatusValues.EM_ANDAMENTO]:  { name: 'historyToggleOff', color: 'warning.main' },
    [ToDoStatusValues.CONCLUIDA]: { name: 'checkCircle', color: 'success.main'   }
};

const getStatusIcon = (status?: ToDoStatus, completed?: boolean): IStatusIconConfig => {
    if (status){ 
        return statusIconConfig[status] ?? statusIconConfig[ToDoStatusValues.NAO_CONCLUIDA];
    }
    return completed 
        ? statusIconConfig[ToDoStatusValues.CONCLUIDA]
        : statusIconConfig[ToDoStatusValues.NAO_CONCLUIDA];
};

const isCompleted = (doc: IToDos) => 
    doc.status === ToDoStatusValues.CONCLUIDA || (!doc.status && doc.completed);

interface IMobileMenuProps {
    isOwner: boolean;
    onView: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

const MobileMenu: React.FC<IMobileMenuProps> = ({ isOwner, onView, onEdit, onDelete }) => {
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);
    return (
        <>
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); setAnchor(e.currentTarget); }}>
                <SysIcon name="moreVert" />
            </IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} onClick={(e) => e.stopPropagation()}>
                {isOwner ? (
                    <>
                        <MenuItem onClick={() => { setAnchor(null); onEdit(); }}>
                            <SysIcon name="edit" sx={{ mr: 1, fontSize: 18 }} />
                            Editar
                        </MenuItem>
                        <MenuItem onClick={() => { setAnchor(null); onDelete(); }} sx={{ color: 'error.main' }}>
                            <SysIcon name="delete" sx={{ mr: 1, fontSize: 18, color: 'error.main' }} />
                            Excluir
                        </MenuItem>
                    </>
                ) : (
                    <MenuItem onClick={() => { setAnchor(null); onView(); }}>
                        <SysIcon name="visibility" sx={{ mr: 1, fontSize: 18 }} />
                        Visualizar
                    </MenuItem>
                )}
            </Menu>
        </>
    );
};

interface IGroupSectionProps {
    title: string;
    count: number;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

const GroupSection: React.FC<IGroupSectionProps> = ({
    title, count, children, defaultOpen = true
}) => {
    const [open, setOpen] = useState(defaultOpen);
    const { GroupSection: GS, GroupHeader, GroupCounter } = ToDosListStyles;

    return (
        <GS>
            <GroupHeader onClick={() => setOpen((p) => !p)}>
                <SysIcon
                    name={open ? 'expandLess' : 'expandMore'}
                    sx={{ fontSize: 20, color: 'sysText.auxiliary' }}
                />
                <Typography variant="subtitle2" color="text.secondary">
                    {title}
                </Typography>
                <GroupCounter>{count}</GroupCounter>
            </GroupHeader>
            <Collapse in={open} timeout="auto" unmountOnExit>
                {children}
            </Collapse>
        </GS>
    );
};

const ToDosTeamView = () => {
    const controller = useContext(ToDosTeamControllerContext);
    const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const {
        Container,
        DesktopActions,
        EmptyState,
        ItemWrapper,
        ItemContent,
        ItemTextBlock,
        LoadingContainer,
        PaginationContainer,
        SearchContainer,
        TaskTitle,
        TaskTitleDone,
        TaskMeta
    } = ToDosListStyles;

    const [selectedToDo, setSelectedToDo] = useState<IToDos | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const { pendingList, pendingTotal, pendingPage, onPendingPageChange,
    doneList, doneTotal, donePage, onDonePageChange,
    loading, pageSize, currentUserId,
    onDeleteButtonClick, onToggleStatus, onSearchChange, } = controller;
    
    const totalPagesPending = Math.ceil(pendingTotal / pageSize);
    const totalPagesDone    = Math.ceil(doneTotal    / pageSize);
    
    const renderItem = (todo: IToDos) => {
        const iconConfig = getStatusIcon(todo.status, todo.completed);
        const done = isCompleted(todo);
        const TitleComp = done ? TaskTitleDone : TaskTitle;
        const isOwner = todo.createdby === currentUserId;
    
        const handleView   = () => { setSelectedToDo(todo); setDrawerOpen(true); };
        const handleEdit = () => navigate('/toDos/edit/' + todo._id);
        const handleDelete = () => DeleteDialog({
            showDialog: sysLayoutContext.showDialog,
            closeDialog: sysLayoutContext.closeDialog,
            title: 'Excluir tarefa',
            message: `Deseja excluir "${todo.title}"?`,
            onDeleteConfirm: () => onDeleteButtonClick(todo)
        });
    
            return (
                <ItemWrapper key={todo._id}>
                    {/* Checkbox — só dono pode marcar */}
                    <Tooltip title={done ? 'Marcar como não concluída' : 'Marcar como concluída'}>
                        <Checkbox
                            checked={done}
                            onClick={(e) => { e.stopPropagation(); onToggleStatus(todo); }}
                            color="success"
                            size="small"
                            sx={{ ml: 0.5, flexShrink: 0 }}
                            disabled={!isOwner}
                        />
                    </Tooltip>
    
                    {/* Área clicável — abre o Drawer */}
                    <ItemContent onClick={handleView}>
                        <SysIcon name={iconConfig.name} sx={{ color: iconConfig.color, fontSize: 22, flexShrink: 0 }} />
                        <ItemTextBlock>
                            <TitleComp>{todo.title}</TitleComp>
                            <TaskMeta>
                                Criada por:{' '}
                                <Box component="span" sx={{ textDecoration: 'underline' }}>
                                    {todo.createdByName ?? '—'}
                                </Box>
                            </TaskMeta>
                        </ItemTextBlock>
                    </ItemContent>
    
                    {/* Desktop: dono vê editar + deletar / não-dono vê olho */}
                    <DesktopActions>
                        {isOwner ? (
                            <>
                                <Tooltip title="Editar tarefa">
                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(); }}>
                                        <SysIcon name="edit" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Excluir tarefa">
                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDelete(); }} sx={{ color: 'error.main' }}>
                                        <SysIcon name="delete" />
                                    </IconButton>
                                </Tooltip>
                            </>
                        ) : (
                            <Tooltip title="Visualizar tarefa">
                                <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleView(); }}>
                                    <SysIcon name="visibility" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </DesktopActions>

                    {/* Mobile: menu 3 pontos com opções condicionais */}
                    {isMobile && (
                        <Box sx={{ flexShrink: 0, pr: 0.5 }}>
                            <MobileMenu
                                isOwner={isOwner}
                                onView={handleView}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        </Box>
                    )}
                </ItemWrapper>
            );
        };
    
        return (
            <Container>
                <SearchContainer>
                    <SysTextField
                        name="search-team"
                        placeholder="Procurar tarefa(s) do time"
                        onChange={onSearchChange}
                        startAdornment={<SysIcon name="search" />}
                    />
                </SearchContainer>
    
                {loading ? (
                    <LoadingContainer>
                        <CircularProgress />
                        <Typography variant="body1">Aguarde, carregando tarefas...</Typography>
                    </LoadingContainer>
                ) : pendingList.length === 0 && doneList.length === 0 ? (
                    <EmptyState>
                        <SysIcon name="description" sx={{ fontSize: 48, color: 'text.disabled' }} />
                        <Typography variant="body1" color="text.secondary">
                            Nenhuma tarefa encontrada.
                        </Typography>
                        <Typography variant="body2" color="text.disabled">
                            Vá em "Minhas Tarefas" e clique em "Adicionar Tarefa" para começar!
                        </Typography>
                    </EmptyState>
                ) : (
                    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    
                        <GroupSection title="Não Concluídas" count={pendingTotal} defaultOpen={true}>
                            {pendingList.map(renderItem)}
                            {totalPagesPending > 1 && (
                                <PaginationContainer>
                                    <Pagination
                                        count={totalPagesPending}
                                        page={pendingPage}
                                        onChange={(_e, p) => onPendingPageChange(p)}
                                        color="primary"
                                        shape="rounded"
                                        showFirstButton
                                        showLastButton
                                        size="small"
                                    />
                                </PaginationContainer>
                            )}
                        </GroupSection>
    
                        {/* ── Concluídas ── */}
                        <GroupSection title="Concluídas" count={doneTotal} defaultOpen={true}>
                            {doneList.map(renderItem)}
                            {totalPagesDone > 1 && (
                                <PaginationContainer>
                                    <Pagination
                                        count={totalPagesDone}
                                        page={donePage}
                                        onChange={(_e, p) => onDonePageChange(p)}
                                        color="primary"
                                        shape="rounded"
                                        showFirstButton
                                        showLastButton
                                        size="small"
                                    />
                                </PaginationContainer>
                            )}
                        </GroupSection>
                    </Box>
                )}
    
                {/* Drawer lateral (desktop) / tela cheia (mobile) */}
                <ToDosDetailDrawer
                    open={drawerOpen}
                    onClose={() => { setSelectedToDo(null); setDrawerOpen(false); }}
                    toDo={selectedToDo}
                    onEdit={() => {
                        setDrawerOpen(false);
                        if (selectedToDo) navigate('/toDos/edit/' + selectedToDo._id);
                    }}
                />
            </Container>
        );
};
export default ToDosTeamView;