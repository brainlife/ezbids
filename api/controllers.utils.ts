import { NextFunction, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { Request as JwtRequest } from 'express-jwt';
import * as config from './config';
import { sessionStore } from './store';
import { ISessionReturn } from './store/types';

export enum HTTP_STATUS {
    OK = 200,
    BAD_REQUEST = 400,
    UNAUTHORIZED = 401,
    NOT_FOUND = 404,
    INTERNAL_SERVER_ERROR = 500,
}

/** `ezBIDS.session` is set by `validateUserCanAccessSession` before later handlers run. */
export type EzBIDSAuthRequestObject = JwtRequest & {
    ezBIDS?: {
        session: ISessionReturn;
    };
};

export const validateUserCanAccessSession = (onlyOwnerCanAccess: boolean) => {
    return (req: EzBIDSAuthRequestObject, res: Response, next: NextFunction) => {
        const sessionId = req.params.session_id;
        const userId = req.auth?.sub as unknown as number;

        if (!sessionId) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ err: 'No sessionId found' });
        }

        if (config.authentication && !userId) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ err: 'No userId found' });
        }

        return sessionStore
            .findById(sessionId)
            .then((session) => {
                if (!session)
                    return res
                        .status(HTTP_STATUS.NOT_FOUND)
                        .json({ err: 'Could not find session with ID: ' + sessionId });

                if (config.authentication) {
                    const isOwner = userId === (session.ownerId ?? null);
                    const isInAllowedUserList = (session.allowedUsers ?? []).some(
                        (allowedUser) => allowedUser === userId
                    );

                    if (onlyOwnerCanAccess && !isOwner) {
                        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ err: 'unauthorized' });
                    } else if (!onlyOwnerCanAccess && !isOwner && !isInAllowedUserList) {
                        return res.status(HTTP_STATUS.UNAUTHORIZED).json({ err: 'unauthorized' });
                    }
                }

                req.ezBIDS = { session };
                next();
                return undefined;
            })
            .catch((err) => {
                console.error(err);
                return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).send({ err: 'internal server error' });
            });
    };
};

/**
 * The defacing methods the handler wrote to <workdir>/deface-methods.json when it started (handler/deface.methods.ts).
 * `reported` is false when the file is missing or unreadable: the handler has not started yet, runs an older image,
 * or does not share this work directory. The UI then says so instead of "no defacing tool" (#275).
 */
export function readDefaceMethods(workdir: string): { methods: string[]; reported: boolean } {
    try {
        const methods = JSON.parse(fs.readFileSync(path.join(workdir, 'deface-methods.json'), 'utf8')).methods;
        return { methods: Array.isArray(methods) ? methods : [], reported: true };
    } catch (err) {
        return { methods: [], reported: false };
    }
}
