--rq.n°1--
-- tipo de equipo--
select 
    te.nombre_tipo_equipo as "TIPO EQUIPO",
    eq.cod_equipo AS "CODIGO EQUIPO",
    eq.descripcion as "DESCRIPCION",
    eq.potencia_w as "POTENCIA WATTS",
    eq.color as color,
    eq.anio_fab as "AÑO FABRICACION",
    TO_CHAR(eq.valor_arriendo_dia,'$999G999G999') as "ARRIENDO POR DIA",
    TO_CHAR(eq.valor_deposito_dia,'$999G999G999') as "DEPOSITO POR DIA",
    to_char((eq.valor_arriendo_dia + eq.valor_deposito_dia), '$999G999G999') as "TOTAL POR DIA"
    
    
from equipo_av  eq 
join tipo_equipo te on te.id_tipo_equipo = eq.id_tipo_equipo
order by te.nombre_tipo_equipo asc;
--- valor arriendo --
select 
    te.nombre_tipo_equipo as "TIPO EQUIPO",
    eq.cod_equipo AS "CODIGO EQUIPO",
    eq.descripcion as "DESCRIPCION",
    eq.potencia_w as "POTENCIA WATTS",
    eq.color as color,
    eq.anio_fab as "AÑO FABRICACION",
    TO_CHAR(eq.valor_arriendo_dia,'$999G999G999') as "ARRIENDO POR DIA",
    TO_CHAR(eq.valor_deposito_dia,'$999G999G999') as "DEPOSITO POR DIA",
    to_char((eq.valor_arriendo_dia + eq.valor_deposito_dia), '$999G999G999') as "TOTAL POR DIA"
    
    
from equipo_av  eq 
join tipo_equipo te on te.id_tipo_equipo = eq.id_tipo_equipo
order by eq.valor_arriendo_dia asc;

-- valor deposito-- 
select 
    te.nombre_tipo_equipo as "TIPO EQUIPO",
    eq.cod_equipo AS "CODIGO EQUIPO",
    eq.descripcion as "DESCRIPCION",
    eq.potencia_w as "POTENCIA WATTS",
    eq.color as color,
    eq.anio_fab as "AÑO FABRICACION",
    TO_CHAR(eq.valor_arriendo_dia,'$999G999G999') as "ARRIENDO POR DIA",
    TO_CHAR(eq.valor_deposito_dia,'$999G999G999') as "DEPOSITO POR DIA",
    to_char((eq.valor_arriendo_dia + eq.valor_deposito_dia), '$999G999G999') as "TOTAL POR DIA"
    
    
from equipo_av  eq 
join tipo_equipo te on te.id_tipo_equipo = eq.id_tipo_equipo
order by eq.valor_deposito_dia desc;
-- codigo de equipo --
select 
    te.nombre_tipo_equipo as "TIPO EQUIPO",
    eq.cod_equipo AS "CODIGO EQUIPO",
    eq.descripcion as "DESCRIPCION",
    eq.potencia_w as "POTENCIA WATTS",
    eq.color as color,
    eq.anio_fab as "AÑO FABRICACION",
    TO_CHAR(eq.valor_arriendo_dia,'$999G999G999') as "ARRIENDO POR DIA",
    TO_CHAR(eq.valor_deposito_dia,'$999G999G999') as "DEPOSITO POR DIA",
    to_char((eq.valor_arriendo_dia + eq.valor_deposito_dia), '$999G999G999') as "TOTAL POR DIA"
    
    
from equipo_av  eq 
join tipo_equipo te on te.id_tipo_equipo = eq.id_tipo_equipo
order by eq.cod_equipo desc;







--rq.n°2--
select TO_CHAR(emp.numrun_emp, '99G999G999') || '-' || emp.dvrun_emp as RUN,
    emp.pnombre_emp || ' ' ||
    emp.snombre_emp || ' ' || 
    emp.appaterno_emp || ' ' || 
    emp.apmaterno_emp as nombre,
    TO_CHAR(fecha_contrato,'dd/MM/yyyy') as "FECHA DE CONTRATO",
    ec.nombre_estado_civil as "ESTADO CIVIL",
    to_char(emp.sueldo_base,'$999G999G999') as "SUELDO BASE"
from empleado emp
JOIN estado_civil ec ON ec.id_estado_civil = emp.id_estado_civil;


--rq.n°3
create table HIST_ARRIENDO_ANUAL_EQUIPO_AV
(cod_equipo number(7) not null constraint PK_cod_equipo_hist primary key,
ano_proceso Date not null,
mes_proceso varchar(15) not null,
cant_arriendos number(10) not null,
total_dias number(6) not null
);

-- obtener los datos para luego insertarlos en la tabla nueva--
select 
    eq.cod_equipo as "CODIGO EQUIPO", 
    EXTRACT(YEAR from sysdate) as "AÑO PROCESO",
    EXTRACT(MONTH FROM sysdate) as "MES PROCESO"
    
from  equipo_av eq
join arriendo_equipo_av arq on eq.cod_equipo = arq.cod_equipo order by arq.cod_equipo asc;


insert into HIST_ARRIENDO_ANUAL_EQUIPO_AV values(cod,)
;  





---req.n°4
select TO_CHAR(emp.numrun_emp, '99G999G999') || '-' || emp.dvrun_emp as RUN,
    emp.pnombre_emp || ' ' ||
    emp.snombre_emp || ' ' || 
    emp.appaterno_emp || ' ' || 
    emp.apmaterno_emp as nombre,
    --debo obtener las coincidencias del run del empleado y contarlas si coinciden
    --luego debo multiplicarlo por el sueldo base y dividir todo esto por 100
    TO_CHAR((emp.sueldo_base * 1)/100,'$999G999G999') as "MONTO BONIFICACION" 
from empleado emp
join equipo_av eq on eq.numrun_emp = emp.numrun_emp 
order by nombre desc;


