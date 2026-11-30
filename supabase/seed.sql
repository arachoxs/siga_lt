-- ==============================================================================
-- SEED DE CUENTAS DE PRUEBA POR ROL (SIGA-LT)
-- Idempotente: inserta si no existe o actualiza credenciales y metadatos.
-- Ejecutar en Supabase SQL Editor o mediante `supabase db reset`.
-- ==============================================================================

DO $$
DECLARE
  v_has_provider_id BOOLEAN;
  v_user_id UUID;
  v_record RECORD;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'auth'
      AND table_name = 'identities'
      AND column_name = 'provider_id'
  ) INTO v_has_provider_id;

  FOR v_record IN
    SELECT *
    FROM (VALUES
      (
        'superadmin@siga.edu.co',
        'SuperAdmin2026*!',
        'SUPERADMINISTRADOR',
        'CC'::tipo_documento_identidad,
        '1000000001',
        'Super',
        'Administrador',
        DATE '1990-01-01',
        'OTRO'::tipo_genero
      ),
      (
        'admin@siga.edu.co',
        'Admin2026*!',
        'ADMINISTRATIVO',
        'CC'::tipo_documento_identidad,
        '1000000002',
        'Laura',
        'Martínez',
        DATE '1992-04-15',
        'FEMENINO'::tipo_genero
      ),
      (
        'educador@siga.edu.co',
        'Educador2026*!',
        'EDUCADOR',
        'CC'::tipo_documento_identidad,
        '1000000003',
        'Carlos',
        'Gómez',
        DATE '1988-09-20',
        'MASCULINO'::tipo_genero
      ),
      (
        'estudiante@siga.edu.co',
        'Estudiante2026*!',
        'ESTUDIANTE',
        'TI'::tipo_documento_identidad,
        '1000000004',
        'Sofía',
        'Restrepo',
        DATE '2010-06-10',
        'FEMENINO'::tipo_genero
      )
    ) AS t(
      email,
      password,
      rol,
      tipo_documento,
      numero_documento,
      nombre,
      apellidos,
      fecha_nacimiento,
      genero
    )
  LOOP
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE email = v_record.email;

    IF v_user_id IS NULL THEN
      v_user_id := gen_random_uuid();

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
        v_record.email,
        extensions.crypt(v_record.password, extensions.gen_salt('bf', 10)),
        now(),
        jsonb_build_object(
          'provider', 'email',
          'providers', ARRAY['email'],
          'rol', v_record.rol,
          'activo', true,
          'primer_ingreso', false
        ),
        jsonb_build_object(
          'nombre', v_record.nombre,
          'apellidos', v_record.apellidos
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
    ELSE
      UPDATE auth.users
      SET
        encrypted_password = extensions.crypt(v_record.password, extensions.gen_salt('bf', 10)),
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        raw_app_meta_data = jsonb_build_object(
          'provider', 'email',
          'providers', ARRAY['email'],
          'rol', v_record.rol,
          'activo', true,
          'primer_ingreso', false
        ),
        raw_user_meta_data = jsonb_build_object(
          'nombre', v_record.nombre,
          'apellidos', v_record.apellidos
        ),
        updated_at = now()
      WHERE id = v_user_id;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM auth.identities WHERE user_id = v_user_id AND provider = 'email'
    ) THEN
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
          jsonb_build_object('sub', v_user_id::text, 'email', v_record.email),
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
          jsonb_build_object('sub', v_user_id::text, 'email', v_record.email),
          'email',
          now(),
          now(),
          now()
        );
      END IF;
    END IF;

    INSERT INTO public.usuario (
      id_usuario,
      tipo_documento,
      numero_documento,
      nombre,
      apellidos,
      fecha_nacimiento,
      genero,
      pais_origen,
      ciudad_origen,
      fecha_aceptacion_datos
    ) VALUES (
      v_user_id,
      v_record.tipo_documento,
      v_record.numero_documento,
      v_record.nombre,
      v_record.apellidos,
      v_record.fecha_nacimiento,
      v_record.genero,
      'Colombia',
      'Pereira',
      now()
    )
    ON CONFLICT (id_usuario) DO UPDATE
    SET
      nombre = EXCLUDED.nombre,
      apellidos = EXCLUDED.apellidos;
  END LOOP;
END $$;
