import { Mail, Phone, Briefcase, CalendarDays, UsersRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_LABELS } from "@/lib/definitions";
import { formatDate, initials } from "@/lib/utils";

export function ProfileCard({
  name,
  email,
  role,
  position,
  phone,
  avatarUrl,
  admissionDate,
  teamName,
}: {
  name: string;
  email: string;
  role: string;
  position?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  admissionDate?: string | null;
  teamName?: string | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Meu perfil</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-14">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback className="text-base">{initials(name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-base font-semibold">{name}</p>
            <Badge variant="outline">{ROLE_LABELS[role] ?? role}</Badge>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="size-3.5" /> {email}
          </div>
          {phone && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-3.5" /> {phone}
            </div>
          )}
          {position && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Briefcase className="size-3.5" /> {position}
            </div>
          )}
          {teamName && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <UsersRound className="size-3.5" /> {teamName}
            </div>
          )}
          {admissionDate && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <CalendarDays className="size-3.5" /> Desde {formatDate(admissionDate)}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
