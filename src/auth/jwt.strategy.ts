import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

 async validate(payload: any) {
  console.log('JWT PAYLOAD:', payload);

  const user = {
    sub: payload.sub,
    uuid: payload.uuid,
    email: payload.email,
    role: payload.role,
    organisationId: payload.organisationId,
    schemaName: payload.schemaName,
    isSuperAdmin: payload.isSuperAdmin === true,
  };

  console.log('AUTHENTICATED USER:', user);

  return user;
}

}