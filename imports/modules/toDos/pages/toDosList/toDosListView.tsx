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
import { ToDosListControllerContext } from './toDosListController';
import DeleteDialog from '../../../../ui/appComponents/showDialog/custom/deleteDialog/deleteDialog';
import SysTextField from '../../../../ui/components/sysFormFields/sysTextField/sysTextField';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import { MaterialSymbolsIconsNames } from '../../../../ui/components/sysIcon/materialSymbolsIcons';
import { SysFab } from '../../../../ui/components/sysFab/sysFab';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import ToDosListStyles from './toDosListStyles';
import { IToDos, ToDoStatus } from '../../api/toDosSch';
import ToDosDetailDrawer from '../toDosDetail/toDosDetailDrawer';

// ─── Helpers de apresentação ────────────────────────────────────────────────

interface IStatusIconConfig {
    name: MaterialSymbolsIconsNames;
    color: string;
}

const statusIconConfig: Record<string, IStatusIconConfig> = {
    nao_concluida: { name: 'description',      color: 'text.disabled'  },
    em_andamento:  { name: 'historyToggleOff', color: 'warning.main'   },
    concluida:     { name: 'checkCircle',       color: 'success.main'   }
};

const getStatusIcon = (status?: ToDoStatus, completed?: boolean): IStatusIconConfig => {
    if (status) 
        return statusIconConfig[status] ?? statusIconConfig.nao_concluida;
    return completed ? statusIconConfig.concluida : statusIconConfig.nao_concluida;
};

const isCompleted = (doc: IToDos) =>
    doc.status === 'concluida' || (!doc.status && doc.completed);

// ─── Menu mobile (3 pontos) ──────────────────────────────────────────────────

interface IMobileMenuProps {
    onEdit: () => void;
    onDelete: () => void;
}

const MobileMenu: React.FC<IMobileMenuProps> = ({ onEdit, onDelete }) => {
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);

    return (
        <>
            <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); setAnchor(e.currentTarget); }}
                aria-label="mais opções"
            >
                <SysIcon name="moreVert" />
            </IconButton>
            <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={() => setAnchor(null)}
                onClick={(e) => e.stopPropagation()}
            >
                <MenuItem onClick={() => { setAnchor(null); onEdit(); }}>
                    <SysIcon name="edit" sx={{ mr: 1, fontSize: 18 }} />
                    Editar
                </MenuItem>
                <MenuItem
                    onClick={() => { setAnchor(null); onDelete(); }}
                    sx={{ color: 'error.main' }}
                >
                    <SysIcon name="delete" sx={{ mr: 1, fontSize: 18, color: 'error.main' }} />
                    Excluir
                </MenuItem>
            </Menu>
        </>
    );
};

// ─── Grupo colapsável ────────────────────────────────────────────────────────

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

// ─── View principal ───────────────────────────────────────────────────────────

const ToDosListView = () => {
    const controller = useContext(ToDosListControllerContext);
    const sysLayoutContext = useContext<IAppLayoutContext>(AppLayoutContext);
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const {
        Container,
        LoadingContainer,
        SearchContainer,
        ItemWrapper,
        ItemContent,
        ItemTextBlock,
        DesktopActions,
        TaskTitle,
        TaskTitleDone,
        TaskMeta,
        PaginationContainer,
        EmptyState
    } = ToDosListStyles;

    const [selectedToDo, setSelectedToDo] = useState<IToDos | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const handleOpenDrawer = (doc: IToDos) => {
        setSelectedToDo(doc);
        setDrawerOpen(true);
    };
    const handleCloseDrawer = () => {
        setSelectedToDo(null);
        setDrawerOpen(false);
    };

    const pending = controller.toDosList.filter((t) => !isCompleted(t));
    const done    = controller.toDosList.filter((t) =>  isCompleted(t));
    const totalPages = Math.ceil(controller.totalCount / controller.pageSize);

    const renderItem = (todo: IToDos) => {
        const iconConfig = getStatusIcon(todo.status, todo.completed);
        const done = isCompleted(todo);
        const TitleComp = done ? TaskTitleDone : TaskTitle;

        const handleEdit = () => navigate('/toDos/edit/' + todo._id);
        const handleDelete = () => DeleteDialog({
            showDialog: sysLayoutContext.showDialog,
            closeDialog: sysLayoutContext.closeDialog,
            title: 'Excluir tarefa',
            message: `Deseja excluir "${todo.title}"?`,
            onDeleteConfirm: () => controller.onDeleteButtonClick(todo)
        });

        return (
            <ItemWrapper key={todo._id}>
                {/* Checkbox — visível sempre, à esquerda */}
                <Tooltip title={done ? 'Marcar como não concluída' : 'Marcar como concluída'}>
                    <Checkbox
                        checked={done}
                        onClick={(e) => { e.stopPropagation(); controller.onToggleStatus(todo); }}
                        color="success"
                        size="small"
                        sx={{ ml: 0.5, flexShrink: 0 }}
                    />
                </Tooltip>

                {/* Área clicável — abre o Drawer */}
                <ItemContent onClick={() => handleOpenDrawer(todo)}>
                    <SysIcon
                        name={iconConfig.name}
                        sx={{ color: iconConfig.color, fontSize: 22, flexShrink: 0 }}
                    />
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

                {/* Desktop: ícones edit + delete visíveis com Tooltip */}
                <DesktopActions>
                    <Tooltip title="Editar tarefa">
                        <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); handleEdit(); }}
                        >
                            <SysIcon name="edit" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir tarefa">
                        <IconButton
                            size="small"
                            onClick={(e) => { e.stopPropagation(); handleDelete(); }}
                            sx={{ color: 'error.main' }}
                        >
                            <SysIcon name="delete" />
                        </IconButton>
                    </Tooltip>
                </DesktopActions>

                {/* Mobile: menu 3 pontos (DesktopActions está display:none em sm) */}
                {isMobile && (
                    <Box sx={{ flexShrink: 0, pr: 0.5 }}>
                        <MobileMenu onEdit={handleEdit} onDelete={handleDelete} />
                    </Box>
                )}
            </ItemWrapper>
        );
    };

    return (
        <Container>
            <Typography variant="h5">Minhas Tarefas</Typography>

            <SearchContainer>
                <SysTextField
                    name="search"
                    placeholder="Procurar tarefa(s)"
                    onChange={controller.onSearchChange}
                    startAdornment={<SysIcon name="search" />}
                />
            </SearchContainer>

            {controller.loading ? (
                <LoadingContainer>
                    <CircularProgress />
                    <Typography variant="body1">Aguarde, carregando tarefas...</Typography>
                </LoadingContainer>
            ) : controller.toDosList.length === 0 ? (
                <EmptyState>
                    <SysIcon name="description" sx={{ fontSize: 48, color: 'text.disabled' }} />
                    <Typography variant="body1" color="text.secondary">
                        Nenhuma tarefa encontrada.
                    </Typography>
                    <Typography variant="body2" color="text.disabled">
                        Clique em Adicionar Tarefa para começar!
                    </Typography>
                </EmptyState>
            ) : (
                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {pending.length > 0 && (
                        <GroupSection title="Não Concluídas" count={pending.length}>
                            {pending.map(renderItem)}
                        </GroupSection>
                    )}
                    {done.length > 0 && (
                        <GroupSection title="Concluídas" count={done.length}>
                            {done.map(renderItem)}
                        </GroupSection>
                    )}

                    {totalPages > 1 && (
                        <PaginationContainer>
                            <Pagination
                                count={totalPages}
                                page={controller.page}
                                onChange={(_e, p) => controller.onPageChange(p)}
                                color="primary"
                                shape="rounded"
                                showFirstButton
                                showLastButton
                            />
                        </PaginationContainer>
                    )}
                </Box>
            )}

            <SysFab
                variant="extended"
                text="Adicionar Tarefa"
                startIcon={<SysIcon name="add" />}
                fixed={true}
                onClick={controller.onAddButtonClick}
            />

            {/* Drawer lateral (desktop) / tela cheia (mobile) */}
            <ToDosDetailDrawer
                open={drawerOpen}
                onClose={handleCloseDrawer}
                toDo={selectedToDo}
                onEdit={() => {
                    handleCloseDrawer();
                    if (selectedToDo) navigate('/toDos/edit/' + selectedToDo._id);
                }}
            />
        </Container>
    );
};

export default ToDosListView;

