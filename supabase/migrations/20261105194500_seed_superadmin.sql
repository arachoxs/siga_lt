-- Aprovisionamiento del Superadministrador Inicial (SIGA-LT)
DO $$
DECLARE
  v_user_id UUID := gen_random_uuid();
  v_email TEXT := 'superadmin@siga.edu.co';
  v_password TEXT := 'SuperAdmin2026*!';
BEGIN
  -- Verificar si el usuario ya existe para evitar duplicados en re-ejecución
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = v_email) THEN
    -- 1. Insertar en auth.users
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
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      v_email,
      extensions.crypt(v_password, extensions.gen_salt('bf')),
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
      now(),
      now()
    );

    -- 2. Insertar en public.usuario (Perfil 1:1)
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

    RAISE NOTICE 'Superadministrador inicial creado exitosamente con ID: %', v_user_id;
  ELSE
    RAISE NOTICE 'El usuario superadministrador ya existe en el sistema.';
  END IF;
END $$;
