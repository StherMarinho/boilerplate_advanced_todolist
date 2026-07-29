import React from 'react';
import {
    Box,
    Button,
    Chip,
    Divider,
    Drawer,
    IconButton,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme
} from '@mui/material';
import { IToDos, ToDoStatusValues, ToDoPriorityValues } from '../../api/toDosSch';
import SysIcon from '../../../../ui/components/sysIcon/sysIcon';
import { MaterialSymbolsIconsNames } from '../../../../ui/components/sysIcon/materialSymbolsIcons';
import ToDosListStyles from '../toDosList/toDosListStyles';

interface IToDosDetailDrawerProps {
    open: boolean;
    onClose: () => void;
    toDo: IToDos | null;
    onEdit: () => void;
}

// Configs de apresentação — ficam na View, não no Controller
interface IStatusConfig {
    label: string;
    color: 'default' | 'warning' | 'success';
    icon: MaterialSymbolsIconsNames;
}

interface IPriorityConfig {
    label: string;
    color: 'default' | 'error' | 'warning';
}

const statusConfig: Record<string, IStatusConfig> = {
    [ToDoStatusValues.NAO_CONCLUIDA]: { label: 'Não concluída', color: 'default', icon: 'description'      },
    [ToDoStatusValues.EM_ANDAMENTO]:  { label: 'Em andamento',  color: 'warning', icon: 'historyToggleOff' },
    [ToDoStatusValues.CONCLUIDA]:     { label: 'Concluída',      color: 'success', icon: 'checkCircle'     }
};

const priorityConfig: Record<string, IPriorityConfig> = {
    [ToDoPriorityValues.BAIXA]: { label: 'Baixa', color: 'default' },
    [ToDoPriorityValues.MEDIA]: { label: 'Média', color: 'warning'  },
    [ToDoPriorityValues.ALTA]:  { label: 'Alta',  color: 'error'    }
};

const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const ToDosDetailDrawer: React.FC<IToDosDetailDrawerProps> = ({
    open, onClose, toDo, onEdit
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const {
        DrawerContent,
        DrawerHeader,
        DrawerBody,
        DrawerSection,
        DrawerFooter
    } = ToDosListStyles;

    if (!toDo) return null;

    const currentStatus = toDo.status ?? (toDo.completed ? 'concluida' : 'nao_concluida');
    const statusInfo   = statusConfig[currentStatus]             ?? statusConfig.nao_concluida;
    const priorityInfo = priorityConfig[toDo.priority ?? 'media'] ?? priorityConfig.media;

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            // Mobile: fullscreen (variant temporary já cobre a tela)
            // Desktop: lateral direito sem cobrir a lista
            variant="temporary"
            PaperProps={{
                sx: {
                    width: isMobile ? '100vw' : '420px',
                    maxWidth: '100vw'
                }
            }}
        >
            <DrawerContent>
                {/* ── Header ── */}
                <DrawerHeader>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                        <SysIcon
                            name={statusInfo.icon}
                            sx={{ color: `${statusInfo.color}.main`, fontSize: 22, flexShrink: 0 }}
                        />
                        <Typography
                            variant="h6"
                            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        >
                            {toDo.title}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        <Tooltip title="Editar tarefa">
                            <IconButton size="small" onClick={onEdit}>
                                <SysIcon name="edit" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Fechar">
                            <IconButton size="small" onClick={onClose}>
                                <SysIcon name="close" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </DrawerHeader>

                {/* ── Corpo ── */}
                <DrawerBody>
                    {/* Descrição */}
                    {toDo.description && (
                        <DrawerSection>
                            <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                Descrição
                            </Typography>
                            <Typography variant="body2" sx={{ lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                                {toDo.description}
                            </Typography>
                        </DrawerSection>
                    )}

                    <Divider />

                    {/* Status + Prioridade lado a lado */}
                    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <DrawerSection>
                            <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                Status
                            </Typography>
                            <Chip
                                label={statusInfo.label}
                                color={statusInfo.color}
                                size="small"
                                icon={
                                    <SysIcon
                                        name={statusInfo.icon}
                                        sx={{ fontSize: '15px !important' }}
                                    />
                                }
                            />
                        </DrawerSection>

                        <DrawerSection>
                            <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                Prioridade
                            </Typography>
                            <Chip
                                label={priorityInfo.label}
                                color={priorityInfo.color}
                                size="small"
                                variant="outlined"
                            />
                        </DrawerSection>
                    </Box>

                    <Divider />

                    {/* Tipo (pessoal ou isPersonalnão) se existir */}
                    {(toDo as any).isPersonal !== undefined && (
                        <DrawerSection>
                            <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                Tipo
                            </Typography>
                            <Typography variant="body2">
                                {(toDo as any).isPersonal ? 'Pessoal' : 'Time'}
                            </Typography>
                        </DrawerSection>
                    )}

                    {/* Datas */}
                    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <DrawerSection>
                            <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                Criado em
                            </Typography>
                            <Typography variant="body2">{formatDate(toDo.createdat)}</Typography>
                        </DrawerSection>

                        {toDo.completed && toDo.completedAt && (
                            <DrawerSection>
                                <Typography variant="caption" color="text.disabled" fontWeight={600}>
                                    Concluída em
                                </Typography>
                                <Typography variant="body2">
                                    {formatDate(toDo.completedAt)}
                                </Typography>
                            </DrawerSection>
                        )}
                    </Box>
                </DrawerBody>

                {/* ── Footer ── */}
                <DrawerFooter>
                    <Typography variant="caption" color="text.disabled">
                        Criada por:{' '}
                        <Box component="span" sx={{ textDecoration: 'underline' }}>
                            {toDo.createdByName ?? '—'}
                        </Box>
                    </Typography>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={onEdit}
                        startIcon={<SysIcon name="edit" />}
                    >
                        Editar
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};

export default ToDosDetailDrawer;