-- ==============================================================================
-- MIGRACIÓN: Aprovisionamiento del Superadministrador Inicial (SIGA-LT)
-- ==============================================================================

DO $$
DECLARE
  v_user_id UUID := gen_random_uuid();
  v_email TEXT := 'superadmin@siga.edu.co';
  v_password TEXT := 'SuperAdmin2026*!';
  v_has_provider_id BOOLEAN;
BEGIN
  -- 1. Limpiar registros previos para asegurar inserción atómica y limpia
  DELETE FROM public.usuario WHERE nombre_de_usuario = 'superadmin' OR numero_documento = '1000000001';
  DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email = v_email);
  DELETE FROM auth.users WHERE email = v_email;

  -- 2. Insertar en auth.users con todos los campos de token en string vacío ('')
  --    (GoTrue en Go crashea con 'Database error querying schema' si estos campos son NULL)
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role,
    is_sso_user,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change_token_current,
    email_change,
    phone_change,
    phone_change_token,
    reauthentication_token,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    v_email,
    extensions.crypt(v_password, extensions.gen_salt('bf', 10)),
    now(),
    jsonb_build_object(
      'provider', 'email',
      'providers', array['email'],
      'rol', 'SUPERADMINISTRADOR'
    ),
    jsonb_build_object(
      'nombre', 'Super',
      'apellidos', 'Administrador'
    ),
    'authenticated',
    'authenticated',
    false,
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    '',
    now(),
    now()
  );

  -- 3. Insertar en auth.identities
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'auth' AND table_name = 'identities' AND column_name = 'provider_id'
  ) INTO v_has_provider_id;

  IF v_has_provider_id THEN
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      v_user_id::text,
      now(),
      now(),
      now()
    );
  ELSE
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      now(),
      now(),
      now()
    );
  END IF;

  -- 4. Insertar en public.usuario (Perfil 1:1)
  INSERT INTO public.usuario (
    id_usuario,
    nombre_de_usuario,
    tipo_documento,
    numero_documento,
    nombre,
    apellidos,
    fecha_nacimiento,
    genero,
    lugar_de_origen,
    activo,
    fecha_aceptacion_datos
  ) VALUES (
    v_user_id,
    'superadmin',
    'CC',
    '1000000001',
    'Super',
    'Administrador',
    '1990-01-01',
    'OTRO',
    'Pereira, Risaralda',
    true,
    now()
  );

  RAISE NOTICE 'Superadministrador inicial aprovisionado exitosamente con ID: %', v_user_id;
END $$;
