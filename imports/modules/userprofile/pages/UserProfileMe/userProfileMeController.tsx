import React, { useCallback, useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from 'meteor/react-meteor-data';
import { IUserProfile } from '../../api/userProfileSch';
import { userprofileApi } from '../../api/userProfileApi';
import { IMeteorError } from '/imports/typings/IMeteorError';
import AppLayoutContext, { IAppLayoutContext } from '/imports/app/appLayoutProvider/appLayoutContext';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';
import UserProfileMeView from './userProfileMeView';
import { ISchema } from '/imports/typings/ISchema';

// 10 avatares pré-definidos — arquivos em public/images/avatars/
export const AVATAR_PRESETS = Array.from({ length: 10 }, (_, i) => ({
    id: `avatar${i + 1}`,
    url: `/images/avatars/avatar${i + 1}.png`,
    label: `Avatar ${i + 1}`,
}));
//tipo de seleção:letra,avatar e upload
export type AvatarSelection =
    | { type: 'letter' }
    | { type: 'preset'; presetId: string; url: string }
    | { type: 'upload'; uploadUrl: string };
//contexto
interface IUserProfileMeContext {
    user: IUserProfile;
    loading: boolean;
    schema: ISchema<IUserProfile>;
    onSubmit: (doc: IUserProfile) => void;
    onCancel: () => void;
    avatarSelection: AvatarSelection;
    setAvatarSelection: (sel: AvatarSelection) => void;
    fileInputRef: React.RefObject<HTMLInputElement>;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    uploadingFile: boolean;
}

export const UserProfileMeContext = React.createContext<IUserProfileMeContext>(
    {} as IUserProfileMeContext
);
// Guarda tudo no campo `photo` (já existe no schema com isImage:true)
// Formato: "preset:/images/avatars/avatar3.png" | base64 | ""
function photoFromSelection(sel: AvatarSelection): string {
    if(sel.type === 'preset'){
        return `preset${sel.url}`;
    }
    if(sel.type === 'upload'){
        return sel.uploadUrl;
    }
    return '';
}
// Converte o campo avatar salvo no banco → AvatarSelection local
function avatarFromUser(user: IUserProfile): AvatarSelection {
    if (!user?.avatar) return { type: 'letter' };
    if (user.avatar.type === 'preset' && user.avatar.presetId) {
        const preset = AVATAR_PRESETS.find(p => p.id === user.avatar!.presetId);
        if (preset) return { type: 'preset', presetId: preset.id, url: preset.url };
    }
    if (user.avatar.type === 'upload' && user.avatar.uploadUrl) {
        return { type: 'upload', uploadUrl: user.avatar.uploadUrl };
    }
    return { type: 'letter' };
}

const UserProfileMeController: React.FC = () => {
    const { showNotification } = useContext<IAppLayoutContext>(AppLayoutContext);
    const { user: authUser } = useContext<IAuthContext>(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const [avatarSelection, setAvatarSelection] = useState<AvatarSelection>({ type: 'letter' });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const avatarInitialized = useRef(false);

    const { user, trackerLoading } = useTracker(() => {
        const subHandle = userprofileApi.subscribe('userProfileDetail', { _id: authUser?._id });
        const user = subHandle?.ready()
            ? (userprofileApi.findOne({ _id: authUser?._id }) as IUserProfile)
            : ({} as IUserProfile);
        return { user, trackerLoading: !!subHandle && !subHandle?.ready() };
    }, [authUser?._id]);

    // Inicializa avatarSelection com o valor do banco, apenas uma vez
    useTracker(() => {
        if (user?._id && !avatarInitialized.current) {
            avatarInitialized.current = true;
            setAvatarSelection(avatarFromUser(user));
        }
    }, [user]);

    // Converte AvatarSelection → campo avatar para salvar no banco
    const onSubmit = useCallback((doc: IUserProfile) => {
        setLoading(true);
        // Salva avatar no campo `photo` que já existe no schema
        const docFinal: IUserProfile = {
            ...doc,
            photo: photoFromSelection(avatarSelection)
        };
        userprofileApi['upsert'](docFinal, (e: IMeteorError) => {
            setLoading(false);
            if (!e) {
                showNotification({ type: 'success', message: 'Perfil atualizado com sucesso!' });
                navigate('/');
            } else {
                showNotification({ type: 'error', message: `Erro ao atualizar perfil: ${e.reason}` });
            }
        });
    }, [avatarSelection]);

    const onCancel = useCallback(() => navigate('/'), [navigate]);

    // Upload de arquivo via attachmentsCollection
    const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Pré-visualização imediata com URL local
        const localUrl = URL.createObjectURL(file);
        setAvatarSelection({ type: 'upload', uploadUrl: localUrl });

        // Upload real para o servidor via attachmentsCollection
        setUploadingFile(true);
        import('/imports/api/attachmentsCollection').then(({ attachmentsCollection }) => {
            attachmentsCollection.insert(
                {
                    file,
                    fileName: `avatar_${authUser?._id}_${Date.now()}`,
                    meta: { userId: authUser?._id, purpose: 'avatar' },
                    isBase64: false,
                    allowWebWorkers: true,
                },
                false
            )
            .on('uploaded', (error: any, fileObj: any) => {
                setUploadingFile(false);
                if (error) {
                    showNotification({ type: 'error', message: 'Erro ao fazer upload da imagem.' });
                    return;
                }
                const uploadUrl = attachmentsCollection.link(fileObj);
                setAvatarSelection({ type: 'upload', uploadUrl });
            });
        });
    }, [authUser?._id]);

    const { username, email } = userprofileApi.getSchema();
    const schemaReduzido = { username, email };

    return (
        <UserProfileMeContext.Provider
            value={{
                user,
                loading: loading || trackerLoading,
                schema: schemaReduzido as ISchema<IUserProfile>,
                onSubmit,
                onCancel,
                avatarSelection,
                setAvatarSelection,
                fileInputRef,
                onFileChange,
                uploadingFile,
            }}
        >
            <UserProfileMeView />
        </UserProfileMeContext.Provider>
    );
};

export default UserProfileMeController;