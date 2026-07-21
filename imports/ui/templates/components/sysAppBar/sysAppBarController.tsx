import React, { ReactNode, useCallback, useContext, useRef } from 'react';
import Context, { ISysAppBarContext } from './sysAppBarContext';
import { useNavigate } from 'react-router-dom';
import SysAppBarView from './sysAppBarView';
import AuthContext from '/imports/app/authProvider/authContext';
import AppLayoutContext from '/imports/app/appLayoutProvider/appLayoutContext';
import { ISysMenuItem, ISysMenuRef } from '/imports/ui/components/sysMenu/sysMenuProvider';
import SysIcon from '/imports/ui/components/sysIcon/sysIcon';
import sysRoutes from '/imports/app/routes/routes';
import { hasValue } from '/imports/libs/hasValue';
import { IAppMenu } from '/imports/modules/modulesTypings';
import SysAvatar from '/imports/ui/components/sysAvatar/sysAvatar';
import { AVATAR_PRESETS } from '/imports/modules/userprofile/pages/UserProfileMe/userProfileMeController';
import { Avatar } from '@mui/material';
import { useTracker } from 'meteor/react-meteor-data';
import { userprofileApi } from '/imports/modules/userprofile/api/userProfileApi';
import { IUserProfile } from '/imports/modules/userprofile/api/userProfileSch';
interface ISysAppBarController {
    logo?: ReactNode;
    menuOptions?: Array<(IAppMenu | null)>;
}

const SysAppBar: React.FC<ISysAppBarController> = ({
    logo,
    menuOptions = []
}) => {
    const { user, isLoggedIn, logout } = useContext(AuthContext);
    const { showModal } = useContext(AppLayoutContext);

    const navigate = useNavigate();
    const menuPerfilRef = useRef<ISysMenuRef>(null);
    const menuMobileRef = useRef<ISysMenuRef>(null);

    const { userProfile } = useTracker(() => {
        const subHandle = userprofileApi.subscribe('userProfileDetail', {_id: user?._id});
        const userProfile = subHandle?.ready()
            ? (userprofileApi.findOne({ _id: user?._id }) as IUserProfile)
            : null
        return { userProfile };
    }, [user?._id]);

    const getAvatarNode = useCallback(() => {
    const avatarData = userProfile?.avatarData;
    if (!avatarData) return <SysAvatar name={userProfile?.username ?? user?.username} />;

    try {
        const parsed = JSON.parse(avatarData);
        if (parsed.type === 'preset' && parsed.presetId) {
            const preset = AVATAR_PRESETS.find(p => p.id === parsed.presetId);
            if (preset) return <Avatar src={preset.url} sx={{ width: 32, height: 32 }} />;
        }
        if (parsed.type === 'upload' && parsed.uploadUrl) {
            return <Avatar src={parsed.uploadUrl} sx={{ width: 32, height: 32 }} />;
        }
    } catch {
        // fallback
    }
    return <SysAvatar name={userProfile?.username ?? user?.username} />;
}, [userProfile, user]);

    const onClickLogo = useCallback((): void => navigate('/'), [navigate]);
    
    const onLogout = useCallback(async (): Promise<void> => { 
        logout(() => navigate('/'));
    }, [navigate]);
    
    const abrirMenuPerfil = useCallback((event: React.MouseEvent<HTMLElement>): void => { 
        menuPerfilRef.current?.openMenu(event)
    }, [menuPerfilRef]);
    
    const abrirMenuMobile = useCallback((event: React.MouseEvent<HTMLElement>): void => {
        menuMobileRef.current?.openMenu(event)
    }, [menuMobileRef]);

    const getOpcoesMenuDeUsuario = useCallback((): Array<ISysMenuItem> => ([
        {
            key: 'perfil',
            // onClick: () => showUserProfileDetailControllerModal(showModal, {}),
            onClick: () => navigate('/userprofile/me'),
            otherProps: {
                label: userProfile?.username ?? user?.username ?? '-',
                startIcon: getAvatarNode(),
            }
        },
        {
            key: 'sair',
            onClick: onLogout,
            otherProps: { label: 'Sair', startIcon: (<SysIcon name='logout'/>)}
        }
    ]), [userProfile, getAvatarNode, onLogout]);

    const getOpcoesMenuMobile = useCallback((): Array<ISysMenuItem> => menuOptions.map((option) => {
        const verificaUsuarioLogadoERotaProtegida = !isLoggedIn && sysRoutes.checkIfRouteIsProtected(option?.path || '');
        if(!hasValue(option) || verificaUsuarioLogadoERotaProtegida) return null;
        return {
            key: 'menu-' + option?.name,
            onClick: () => navigate(option?.path || ''),
            resources: option?.resources,
            otherProps: {
                label: option?.name || '',
                startIcon: option?.icon,
            }
        };
    }).filter((option) => option !== null), [menuOptions, navigate, isLoggedIn]);

    const providerValue: ISysAppBarContext = {
        userName: user?.username || '-',
        menuOptions,
        menuPerfilRef,
        menuMobileRef,
        onClickLogo,
        abrirMenuPerfil,
        abrirMenuMobile,
        getOpcoesMenuDeUsuario,
        getOpcoesMenuMobile,
        avatarNode: getAvatarNode(),
    };

    return (
        <Context.Provider value={providerValue}>
            <SysAppBarView logo={logo} />
        </Context.Provider>
    )
};

export default SysAppBar;