-- ==============================================================================
-- SUITE DE PRUEBAS DE VALIDACIÓN DE ESQUEMA Y RESTRICCIONES (SIGA-LT)
-- Modo de ejecución: Ejecutar en el SQL Editor de Supabase.
-- Resultado: Retorna una tabla con cada test ejecutado y su estado (PASS / FAIL).
-- ==============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION pg_temp.run_schema_tests()
RETURNS TABLE (test_id INT, test_name TEXT, resultado TEXT) AS $$
DECLARE
  v_test_auth_id UUID := gen_random_uuid();
  v_test_auth_id_2 UUID := gen_random_uuid();
  v_programa_id BIGINT;
  v_indicador_id BIGINT;
  v_grupo_id BIGINT;
  v_matricula_id BIGINT;
  v_clase_id BIGINT;
  v_error_ocurrido BOOLEAN;
BEGIN
  -- Setup: Crear usuarios ficticios en auth.users
  INSERT INTO auth.users (id, email, raw_app_meta_data)
  VALUES 
    (v_test_auth_id, 'test_user_1@lucytejada.gov.co', '{"rol": "ESTUDIANTE"}'::jsonb),
    (v_test_auth_id_2, 'test_user_2@lucytejada.gov.co', '{"rol": "EDUCADOR"}'::jsonb);

  -- ----------------------------------------------------------------------------
  -- TEST 1: test_usuario_perfil_vinculado_a_auth
  -- ----------------------------------------------------------------------------
  INSERT INTO public.usuario (
    id_usuario, nombre_de_usuario, tipo_documento, numero_documento,
    nombre, apellidos, fecha_nacimiento, genero, lugar_de_origen
  ) VALUES (
    v_test_auth_id, 'estudiante_test_1', 'CC', '1088001001',
    'Juan', 'Perez', '2000-01-15', 'MASCULINO', 'Pereira'
  );

  INSERT INTO public.usuario (
    id_usuario, nombre_de_usuario, tipo_documento, numero_documento,
    nombre, apellidos, fecha_nacimiento, genero, lugar_de_origen
  ) VALUES (
    v_test_auth_id_2, 'docente_test_2', 'CC', '1088001002',
    'Maria', 'Gomez', '1985-05-20', 'FEMENINO', 'Pereira'
  );

  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.usuario (
      id_usuario, nombre_de_usuario, tipo_documento, numero_documento,
      nombre, apellidos, fecha_nacimiento, genero, lugar_de_origen
    ) VALUES (
      gen_random_uuid(), 'fantasma', 'CC', '999999999',
      'Test', 'Invalido', '2000-01-01', 'OTRO', 'Pereira'
    );
  EXCEPTION WHEN foreign_key_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 1; test_name := 'test_usuario_perfil_vinculado_a_auth'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 1; test_name := 'test_usuario_perfil_vinculado_a_auth'; resultado := 'FAIL (FK no rechazó UUID inválido)'; RETURN NEXT;
  END IF;

  -- ----------------------------------------------------------------------------
  -- TEST 2: test_direccion_relacion_uno_a_uno_opcional
  -- ----------------------------------------------------------------------------
  INSERT INTO public.direccion (
    id_usuario, departamento, municipio, barrio, direccion
  ) VALUES (
    v_test_auth_id, 'Risaralda', 'Pereira', 'Centro', 'Carrera 10 # 16-40'
  );

  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.direccion (
      id_usuario, departamento, municipio, barrio, direccion
    ) VALUES (
      v_test_auth_id, 'Risaralda', 'Pereira', 'Alpujarra', 'Calle 20 # 5-10'
    );
  EXCEPTION WHEN unique_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 2; test_name := 'test_direccion_relacion_uno_a_uno_opcional'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 2; test_name := 'test_direccion_relacion_uno_a_uno_opcional'; resultado := 'FAIL (Permitió más de una dirección)'; RETURN NEXT;
  END IF;

  -- ----------------------------------------------------------------------------
  -- TEST 3: test_indicador_codigo_unico_por_programa
  -- ----------------------------------------------------------------------------
  INSERT INTO public.programa_academico (nombre, descripcion)
  VALUES ('Teatro', 'Formación escénica básica')
  RETURNING id_programa INTO v_programa_id;

  INSERT INTO public.indicador (id_programa, codigo, nombre, descripcion)
  VALUES (v_programa_id, 'IND-01', 'Expresión corporal', 'Manejo del espacio')
  RETURNING id_indicador INTO v_indicador_id;

  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.indicador (id_programa, codigo, nombre, descripcion)
    VALUES (v_programa_id, 'IND-01', 'Otro indicador duplicado', 'Error esperado');
  EXCEPTION WHEN unique_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 3; test_name := 'test_indicador_codigo_unico_por_programa'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 3; test_name := 'test_indicador_codigo_unico_por_programa'; resultado := 'FAIL (Permitió código duplicado en el programa)'; RETURN NEXT;
  END IF;

  -- ----------------------------------------------------------------------------
  -- TEST 4: test_grupo_restricciones_fechas_y_cupo
  -- ----------------------------------------------------------------------------
  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.grupo (
      id_programa, codigo_grupo, cupo_maximo,
      fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion
    ) VALUES (
      v_programa_id, 'TEA-01-FAIL', 0,
      '2026-03-01', '2026-06-30', '2026-02-28'
    );
  EXCEPTION WHEN check_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 4; test_name := 'test_grupo_restricciones_fechas_y_cupo'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 4; test_name := 'test_grupo_restricciones_fechas_y_cupo'; resultado := 'FAIL (Permitió cupo <= 0)'; RETURN NEXT;
  END IF;

  -- Crear grupo válido
  INSERT INTO public.grupo (
    id_programa, codigo_grupo, cupo_maximo,
    fecha_inicio, fecha_finalizacion, fecha_limite_inscripcion
  ) VALUES (
    v_programa_id, 'TEA-01', 25,
    '2026-03-01', '2026-06-30', '2026-02-28'
  )
  RETURNING id_grupo INTO v_grupo_id;

  INSERT INTO public.educador_grupo (id_educador, id_grupo)
  VALUES (v_test_auth_id_2, v_grupo_id);

  -- ----------------------------------------------------------------------------
  -- TEST 5: test_matricula_estudiante_unico_por_grupo_y_fechas
  -- ----------------------------------------------------------------------------
  INSERT INTO public.matricula (
    id_estudiante, id_grupo, fecha_inscripcion
  ) VALUES (
    v_test_auth_id, v_grupo_id, '2026-02-15'
  )
  RETURNING id_matricula INTO v_matricula_id;

  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.matricula (
      id_estudiante, id_grupo, fecha_inscripcion
    ) VALUES (
      v_test_auth_id, v_grupo_id, '2026-02-16'
    );
  EXCEPTION WHEN unique_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 5; test_name := 'test_matricula_estudiante_unico_por_grupo_y_fechas'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 5; test_name := 'test_matricula_estudiante_unico_por_grupo_y_fechas'; resultado := 'FAIL (Permitió doble matrícula en el mismo grupo)'; RETURN NEXT;
  END IF;

  -- ----------------------------------------------------------------------------
  -- TEST 6: test_asistencia_pk_compuesta_e_integridad
  -- ----------------------------------------------------------------------------
  INSERT INTO public.clase (
    id_grupo, id_educador, fecha, hora_inicio, hora_finalizacion
  ) VALUES (
    v_grupo_id, v_test_auth_id_2, '2026-03-05', '14:00:00', '16:00:00'
  )
  RETURNING id_clase INTO v_clase_id;

  INSERT INTO public.asistencia (id_matricula, id_clase, asistio)
  VALUES (v_matricula_id, v_clase_id, true);

  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.asistencia (id_matricula, id_clase, asistio)
    VALUES (v_matricula_id, v_clase_id, false);
  EXCEPTION WHEN unique_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 6; test_name := 'test_asistencia_pk_compuesta_e_integridad'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 6; test_name := 'test_asistencia_pk_compuesta_e_integridad'; resultado := 'FAIL (Permitió duplicar asistencia)'; RETURN NEXT;
  END IF;

  -- ----------------------------------------------------------------------------
  -- TEST 7: test_nota_rango_calificacion_cualitativa
  -- ----------------------------------------------------------------------------
  v_error_ocurrido := false;
  BEGIN
    INSERT INTO public.nota (
      id_matricula, id_indicador, id_educador, calificacion_cualitativa
    ) VALUES (
      v_matricula_id, v_indicador_id, v_test_auth_id_2, 5
    );
  EXCEPTION WHEN check_violation THEN
    v_error_ocurrido := true;
  END;

  IF v_error_ocurrido THEN
    test_id := 7; test_name := 'test_nota_rango_calificacion_cualitativa'; resultado := 'PASS'; RETURN NEXT;
  ELSE
    test_id := 7; test_name := 'test_nota_rango_calificacion_cualitativa'; resultado := 'FAIL (Permitió calificación fuera de 1..4)'; RETURN NEXT;
  END IF;

  RETURN;
END;
$$ LANGUAGE plpgsql;

-- Ejecutar la función y mostrar la tabla de resultados
SELECT * FROM pg_temp.run_schema_tests();

-- Revertir todos los cambios de prueba
ROLLBACK;
